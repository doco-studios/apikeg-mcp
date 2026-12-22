#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { BUNDLES, createBridge, readOptions } from "../lib/bridge.mjs";

const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const argv = process.argv.slice(2);

if (argv.includes("--help") || argv.includes("-h")) {
  process.stderr.write(`Usage: apikeg-mcp [--bundle=<name>] [--service=<name>] [--playground] [--no-local-redact]

Bundles: ${BUNDLES.join(", ")}

APIKEG_API_KEY        Your key, from https://apikeg.com/account. Not needed with --playground.
APIKEG_LOCAL_REDACT   Set to false to send logs and HAR files without removing secrets first.
`);
  process.exit(0);
}

let options;
try {
  options = readOptions(argv, process.env);
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exit(1);
}

const handleLine = createBridge({
  ...options,
  version,
  write: (text) => process.stdout.write(text),
  log: (text) => process.stderr.write(`apikeg-mcp: ${text}\n`),
});
createInterface({ input: process.stdin, crlfDelay: Infinity }).on("line", handleLine);
