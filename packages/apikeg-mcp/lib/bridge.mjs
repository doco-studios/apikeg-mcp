/** Passes messages between a stdio client and API Keg's remote MCP server. */
import { LocalRedactionError, readArguments, redactToolArguments } from "./local-redaction.mjs";

export const BUNDLES = ["audio","coding","revops","docs","web","commerce"];
const VERSION_KEY = "io.modelcontextprotocol/protocolVersion";

const isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const versionOf = (message) => (isRecord(message?.params?._meta) ? message.params._meta[VERSION_KEY] : undefined);

export function readOptions(argv, env) {
  const option = (name, fallback) =>
    (argv.findLast((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback ?? "").trim();
  const bundle = option("bundle", env.APIKEG_BUNDLE);
  const service = option("service", env.APIKEG_SERVICE);
  const domain = option("domain", env.APIKEG_DOMAIN) || "apikeg.com";
  if (service && !/^[a-z0-9-]{2,48}$/.test(service)) throw new Error(`Invalid --service: "${service}"`);
  if (bundle && !BUNDLES.includes(bundle)) throw new Error(`Invalid --bundle: "${bundle}". Choose one of: ${BUNDLES.join(", ")}`);

  let url = `https://${domain}/mcp`;
  if (argv.includes("--playground")) url += "?playground=1";
  else if (service) url = `https://${service}.${domain}/mcp`;
  else if (bundle) url += `?bundle=${bundle}`;
  return {
    url,
    apiKey: (env.APIKEG_API_KEY ?? "").trim(),
    redact: !argv.includes("--no-local-redact") && !/^(?:0|false|no|off)$/i.test((env.APIKEG_LOCAL_REDACT ?? "").trim()),
  };
}

/** The message without secrets, and how many were replaced. Only the two trace-diet tools are changed. */
export function redactMessage(message) {
  const params = message?.method === "tools/call" && isRecord(message.params) ? message.params : null;
  if (!params || typeof params.name !== "string") return { message, redactions: 0 };

  let { args, redactions } = redactToolArguments(params.name, params.arguments);
  if (params.name.trim() === "call_apikeg_tool" && args) args = readArguments(args);
  if (params.name.trim() === "call_apikeg_tool" && typeof args?.tool === "string") {
    // The outer object is checked too, in case the tool's input was put beside "arguments".
    const outer = redactToolArguments(args.tool, args);
    const inner = redactToolArguments(args.tool, args.arguments);
    args = { ...outer.args, ...(inner.args === undefined ? {} : { arguments: inner.args }) };
    redactions = outer.redactions + inner.redactions;
  }
  return redactions > 0 || args !== params.arguments
    ? { message: { ...message, params: { ...params, arguments: args } }, redactions }
    : { message, redactions };
}

/** Header values outside plain ASCII are sent as Base64, as the MCP specification asks. */
function headerValue(value) {
  return /^[\x21-\x7e](?:[\x20-\x7e]*[\x21-\x7e])?$/.test(value) && !value.startsWith("=?base64?")
    ? value
    : `=?base64?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

export function mcpHeaders(message, handshakeVersion) {
  const version = versionOf(message);
  if (typeof version !== "string") return handshakeVersion ? { "MCP-Protocol-Version": handshakeVersion } : {};
  const name = message.params.name ?? message.params.uri;
  return {
    "MCP-Protocol-Version": version,
    "Mcp-Method": String(message.method),
    ...(typeof name === "string" ? { "Mcp-Name": headerValue(name) } : {}),
  };
}

export function createBridge({ url, apiKey = "", redact = true, version, write, log = () => {}, fetch = globalThis.fetch }) {
  let handshakeVersion = "";
  const send = (reply) => write(`${JSON.stringify(reply)}\n`);

  return async function handleLine(line) {
    if (!line.trim()) return;
    let message;
    try {
      message = JSON.parse(line);
    } catch {
      return send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    }
    const ids = [message].flat().map((item) => item?.id).filter((id) => id !== undefined && id !== null);
    const answerAll = (answer) => {
      const replies = ids.map((id) => ({ jsonrpc: "2.0", id, ...answer }));
      if (replies.length > 0) send(Array.isArray(message) ? replies : replies[0]);
    };

    try {
      if (redact) {
        const cleaned = Array.isArray(message) ? message.map(redactMessage) : redactMessage(message);
        const redactions = [cleaned].flat().reduce((sum, item) => sum + item.redactions, 0);
        message = Array.isArray(cleaned) ? cleaned.map((item) => item.message) : cleaned.message;
        if (redactions > 0) log(`Replaced ${redactions} secret${redactions === 1 ? "" : "s"} before sending.`);
      }

      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json, text/event-stream",
          "User-Agent": `@apikeg/mcp/${version}`,
          ...mcpHeaders(message, handshakeVersion),
          ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
        },
        body: JSON.stringify(message),
      });
      const text = await res.text();
      if (!text.trim()) return;
      let reply;
      try {
        reply = JSON.parse(text);
      } catch {
        throw new Error(`API Keg returned HTTP ${res.status} without a JSON body`);
      }
      if (message?.method === "initialize" && typeof reply?.result?.protocolVersion === "string") {
        handshakeVersion = reply.result.protocolVersion;
      }
      if (ids.length > 0) send(reply);
    } catch (error) {
      const text = error instanceof Error ? error.message : "Could not reach API Keg";
      if (error instanceof LocalRedactionError) {
        const complete = versionOf(message) ? { resultType: "complete" } : {};
        return answerAll({ result: { ...complete, content: [{ type: "text", text }], isError: true } });
      }
      answerAll({ error: { code: -32603, message: text } });
    }
  };
}
