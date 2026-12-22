import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createBridge, readOptions } from "../lib/bridge.mjs";

const SECRET = "planted-Value-9fQ27xL0";
const modern = { _meta: { "io.modelcontextprotocol/protocolVersion": "2026-07-28" } };

/** Runs messages through the bridge and records what was sent and written. */
async function run(messages, options = {}, answer = (message) => ({ jsonrpc: "2.0", id: message.id, result: {} })) {
  const sent = [];
  const written = [];
  const logged = [];
  const handleLine = createBridge({
    url: "https://apikeg.com/mcp",
    version: "test",
    write: (text) => written.push(JSON.parse(text)),
    log: (text) => logged.push(text),
    fetch: async (url, init) => {
      const message = JSON.parse(init.body);
      sent.push({ url, headers: init.headers, message, body: init.body });
      const reply = answer(message);
      return reply instanceof Response ? reply : Response.json(reply);
    },
    ...options,
  });
  for (const message of messages) await handleLine(typeof message === "string" ? message : JSON.stringify(message));
  return { sent, written, logged };
}

const call = (name, args, id = 1) => ({ jsonrpc: "2.0", id, method: "tools/call", params: { name, arguments: args } });

describe("local redaction", () => {
  const logs = { logs: `INFO login password=${SECRET}` };
  const har = { har: { log: { entries: [{ request: { url: "https://a.example/", headers: [{ name: "Authorization", value: SECRET }] } }] } } };

  it("removes secrets before a request is sent, called directly or through call_apikeg_tool", async () => {
    for (const [tool, args] of [["cluster_logs", logs], ["distill_har_capture", har]]) {
      for (const message of [
        call(tool, args),
        call("call_apikeg_tool", { tool, arguments: args }),
        call("call_apikeg_tool", { tool, arguments: JSON.stringify(args) }),
        call("call_apikeg_tool", { tool, ...args }),
        call("call_apikeg_tool", JSON.stringify({ tool, arguments: args })),
        [call(tool, args)],
      ]) {
        const { sent, logged } = await run([message]);
        assert.equal(sent.length, 1);
        assert.ok(!sent[0].body.includes(SECRET), sent[0].body);
        assert.match(sent[0].body, /\[REDACTED:/);
        assert.deepEqual(logged, ["Replaced 1 secret before sending."]);
      }
    }
  });

  it("sends nothing when it can't read the input", async () => {
    const { sent, written } = await run([call("distill_har_capture", { harJson: `{"a": ${SECRET}` })]);
    assert.equal(sent.length, 0);
    assert.equal(written[0].result.isError, true);
    assert.match(written[0].result.content[0].text, /Nothing was sent/);
    assert.ok(!JSON.stringify(written).includes(SECRET));
    const batch = await run([[call("cluster_logs", SECRET, 5), { jsonrpc: "2.0", id: 6, method: "tools/list" }]]);
    assert.equal(batch.sent.length, 0);
    assert.deepEqual(batch.written[0].map(({ id }) => id), [5, 6]);
  });

  it("can be switched off, and doesn't change other tools", async () => {
    assert.ok((await run([call("cluster_logs", logs)], { redact: false })).sent[0].body.includes(SECRET));
    const other = call("query_tabular_data", { password: SECRET });
    assert.deepEqual((await run([other])).sent[0].message, other);
  });
});

describe("messages", () => {
  it("sends the headers that each MCP version needs", async () => {
    const { sent } = await run(
      [
        { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } },
        { jsonrpc: "2.0", id: 2, method: "tools/list" },
        { jsonrpc: "2.0", id: 3, method: "tools/call", params: { ...modern, name: "cluster_logs", arguments: {} } },
        { jsonrpc: "2.0", id: 4, method: "tools/call", params: { ...modern, name: "größe" } },
      ],
      { apiKey: "ak_test_x" },
      (message) => ({ jsonrpc: "2.0", id: message.id, result: message.method === "initialize" ? { protocolVersion: "2025-06-18" } : {} }),
    );
    assert.equal(sent[0].headers["MCP-Protocol-Version"], undefined);
    assert.equal(sent[1].headers["MCP-Protocol-Version"], "2025-06-18");
    assert.equal(sent[1].headers["Mcp-Method"], undefined);
    assert.equal(sent[2].headers["MCP-Protocol-Version"], "2026-07-28");
    assert.equal(sent[2].headers["Mcp-Method"], "tools/call");
    assert.equal(sent[2].headers["Mcp-Name"], "cluster_logs");
    assert.equal(sent[3].headers["Mcp-Name"], `=?base64?${Buffer.from("größe").toString("base64")}?=`);
    for (const { headers } of sent) assert.equal(headers.Authorization, "Bearer ak_test_x");
  });

  it("answers what the client asked, and nothing else", async () => {
    const notification = { jsonrpc: "2.0", method: "notifications/initialized" };
    assert.deepEqual((await run([notification], {}, () => new Response(null, { status: 202 }))).written, []);
    assert.equal((await run(["{nope"])).written[0].error.code, -32700);
    const { written } = await run([call("x", {}, "a")], {}, () => new Response("<html>", { status: 502 }));
    assert.deepEqual(written, [{ jsonrpc: "2.0", id: "a", error: { code: -32603, message: "API Keg returned HTTP 502 without a JSON body" } }]);
  });
});

describe("options", () => {
  it("chooses the server", () => {
    const url = (argv, env = {}) => readOptions(argv, env).url;
    assert.equal(url([]), "https://apikeg.com/mcp");
    assert.equal(url(["--bundle=docs"]), "https://apikeg.com/mcp?bundle=docs");
    assert.equal(url([], { APIKEG_SERVICE: "sheet-sql" }), "https://sheet-sql.apikeg.com/mcp");
    assert.equal(url(["--playground"]), "https://apikeg.com/mcp?playground=1");
    assert.throws(() => url(["--bundle=nope"]), /Choose one of/);
    assert.throws(() => url(["--service=a/b"]), /Invalid/);
  });

  it("removes secrets unless told not to", () => {
    assert.equal(readOptions([], {}).redact, true);
    assert.equal(readOptions(["--no-local-redact"], {}).redact, false);
    assert.equal(readOptions([], { APIKEG_LOCAL_REDACT: "false" }).redact, false);
  });
});
