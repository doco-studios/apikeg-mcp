// Generated. Changes made here are overwritten.
/** Removes secrets on the caller's computer, before a request is sent. Used by the @apikeg/mcp package. */
import { redactLogLines } from "./log-redaction.mjs";
import {
  redactHeaderValue,
  redactInlineSecrets,
  redactJsonValue,
  redactTextBody,
  redactUrlAndExtractQueryKeys,

} from "./secret-redaction.mjs";

/** The request can't be checked, so it must not be sent. */
export class LocalRedactionError extends Error {}

const isRecord = (value         )                => typeof value === "object" && value !== null && !Array.isArray(value);
const records = (value         )         => (Array.isArray(value) ? value.filter(isRecord) : []);

function redactBody(text        , tracker                  )         {
  const trimmed = text.trim();
  if (/^[{[]/.test(trimmed)) {
    try {
      return JSON.stringify(redactJsonValue(JSON.parse(trimmed), tracker, 0, Infinity));
    } catch {
      // Cut-off JSON is handled as text.
    }
  }
  return redactTextBody(trimmed, tracker);
}

/** The readable text of a body. A binary body is left out. */
function bodyText(content      )                     {
  if (typeof content.text !== "string") return undefined;
  if (typeof content.encoding !== "string" || content.encoding.toLowerCase() !== "base64") return content.text;
  try {
    const bytes = Uint8Array.from(atob(content.text.replace(/\s+/g, "")), (c) => c.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return undefined;
  }
}

const redactHeaders = (headers         , tracker                  )              =>
  records(headers).map((header) => ({
    name: String(header.name ?? ""),
    value: redactHeaderValue(String(header.name ?? ""), String(header.value ?? ""), tracker).value,
  }));

function redactUrl(url         , query         , tracker                  )         {
  const pairs = records(query).map((pair) => ({ name: String(pair.name ?? ""), value: String(pair.value ?? "") }));
  try {
    return redactUrlAndExtractQueryKeys(new URL(String(url)), pairs, tracker).redactedUrl;
  } catch {
    // The service skips entries without a usable address, so nothing is lost.
    return "";
  }
}

/** Copies only the fields that the service reads. Cookie lists, socket messages and other extras are never sent. */
function redactEntry(entry      , tracker                  )       {
  const request = isRecord(entry.request) ? entry.request : {};
  const response = isRecord(entry.response) ? entry.response : {};
  const post = isRecord(request.postData) ? request.postData : null;
  const content = isRecord(response.content) ? response.content : {};
  const params = records(post?.params)
    .map((param) => `${encodeURIComponent(String(param.name ?? ""))}=${encodeURIComponent(String(param.value ?? ""))}`)
    .join("&");
  const sent = typeof post?.text === "string" && post.text ? post.text : params;
  const received = bodyText(content);
  return {
    startedDateTime: entry.startedDateTime,
    time: entry.time,
    _resourceType: entry._resourceType,
    request: {
      method: request.method,
      url: redactUrl(request.url, request.queryString, tracker),
      headers: redactHeaders(request.headers, tracker),
      ...(post ? { postData: { mimeType: post.mimeType, text: redactBody(sent, tracker) } } : {}),
    },
    response: {
      status: response.status,
      statusText: redactInlineSecrets(String(response.statusText ?? ""), tracker),
      headers: redactHeaders(response.headers, tracker),
      content: {
        size: content.size,
        mimeType: content.mimeType,
        ...(received === undefined ? {} : { text: redactBody(received, tracker) }),
      },
      ...(typeof response._error === "string" ? { _error: redactInlineSecrets(response._error, tracker) } : {}),
    },
  };
}

function redactHar(har         , tracker                  )       {
  const root = isRecord(har) ? har : {};
  const entries = isRecord(root.log) && Array.isArray(root.log.entries) ? root.log.entries : root.entries;
  // Without entries, the service explains what is missing.
  return Array.isArray(entries) ? { log: { entries: records(entries).map((entry) => redactEntry(entry, tracker)) } } : {};
}

function redactHarJson(text        , tracker                  )         {
  let har         ;
  try {
    har = JSON.parse(text);
  } catch {
    throw new LocalRedactionError("harJson is not valid JSON, so secrets could not be removed. Nothing was sent.");
  }
  return JSON.stringify(redactHar(har, tracker));
}

const REDACTED_TOOLS = new Set(["distill_har_capture", "cluster_logs"]);

/** Some clients send the arguments as JSON text. */
export function readArguments(args         )       {
  let value = args;
  if (typeof args === "string") {
    try {
      value = JSON.parse(args);
    } catch {
      // Refused below.
    }
  }
  if (!isRecord(value)) throw new LocalRedactionError("The tool arguments are not a JSON object, so secrets could not be removed. Nothing was sent.");
  return value;
}

/** The same arguments without secrets. Other tools' arguments are returned as they are. */
export function redactToolArguments(toolName        , input         )                                        {
  const tool = toolName.trim().toLowerCase().replaceAll("-", "_");
  if (!REDACTED_TOOLS.has(tool) || input === undefined || input === null) return { args: input, redactions: 0 };
  const args = readArguments(input);
  const tracker                   = { enabled: true, total: 0, byType: {} };
  const out       = { ...args };
  if (tool === "distill_har_capture") {
    if (typeof args.har === "string") out.har = redactHarJson(args.har, tracker);
    else if (args.har !== undefined) out.har = redactHar(args.har, tracker);
    if (args.harJson !== undefined) {
      out.harJson = redactHarJson(typeof args.harJson === "string" ? args.harJson : JSON.stringify(args.harJson), tracker);
    }
  } else {
    const redact = (value         )          =>
      typeof value === "string" ? redactLogLines(value.split(/\r?\n/), tracker).join("\n")
        : Array.isArray(value) ? redactLogLines(value.map(String), tracker)
          : value;
    if (args.logs !== undefined) out.logs = redact(args.logs);
    if (args.lines !== undefined) out.lines = redact(args.lines);
  }
  return { args: out, redactions: tracker.total };
}
