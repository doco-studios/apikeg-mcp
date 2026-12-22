#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";

const VERSION = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version;
const VALID_BUNDLES = new Set(["coding","revops","docs","web","commerce"]);

function resolveRemoteMcpUrl(argv, env) {
  let bundle = env.APIKEG_BUNDLE || "";
  let service = env.APIKEG_SERVICE || "";
  let domain = env.APIKEG_DOMAIN || "apikeg.com";
  let playground = false;

  for (const arg of argv) {
    if (arg.startsWith("--bundle=")) bundle = arg.slice("--bundle=".length).trim();
    else if (arg.startsWith("--service=")) service = arg.slice("--service=".length).trim();
    else if (arg.startsWith("--domain=")) domain = arg.slice("--domain=".length).trim();
    else if (arg === "--playground") playground = true;
    else if (arg === "--help" || arg === "-h") {
      process.stderr.write(
        "Usage: apikeg-mcp [--bundle=<name>] [--service=<name>] [--playground]\n" +
          `Bundles: ${[...VALID_BUNDLES].join(", ")}\n` +
          "Env:   APIKEG_API_KEY=ak_live_... (from https://apikeg.com/account; not needed with --playground)\n",
      );
      process.exit(0);
    }
  }

  if (playground) return `https://${domain}/mcp?playground=1`;
  if (service) {
    if (!/^[a-z0-9-]{2,48}$/.test(service)) {
      throw new Error(`Invalid --service slug: "${service}"`);
    }
    return `https://${service}.${domain}/mcp`;
  }
  if (bundle) {
    if (!VALID_BUNDLES.has(bundle)) {
      throw new Error(`Invalid --bundle="${bundle}". Choose: ${[...VALID_BUNDLES].join(", ")}`);
    }
    return `https://${domain}/mcp?bundle=${encodeURIComponent(bundle)}`;
  }
  return `https://${domain}/mcp`;
}

const targetUrl = resolveRemoteMcpUrl(process.argv.slice(2), process.env);
const apiKey = (process.env.APIKEG_API_KEY || "").trim();

const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  let parsedId = null;
  try {
    const msg = JSON.parse(trimmed);
    parsedId = msg?.id ?? null;
  } catch {
    process.stdout.write(
      JSON.stringify({
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error" },
      }) + "\n",
    );
    return;
  }

  try {
    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json",
      "User-Agent": `@apikeg/mcp/${VERSION}`,
    };
    if (apiKey) {
      headers.Authorization = `Bearer ${apiKey}`;
    }

    const res = await fetch(targetUrl, {
      method: "POST",
      headers,
      body: trimmed,
    });

    if (res.status === 202 || res.status === 204) {
      return;
    }

    const text = await res.text();
    if (text.trim()) {
      const compact = JSON.stringify(JSON.parse(text));
      process.stdout.write(`${compact}\n`);
    }
  } catch (err) {
    if (parsedId !== null && parsedId !== undefined) {
      process.stdout.write(
        JSON.stringify({
          jsonrpc: "2.0",
          id: parsedId,
          error: {
            code: -32603,
            message: err instanceof Error ? err.message : "Upstream MCP transport error",
          },
        }) + "\n",
      );
    }
  }
});
