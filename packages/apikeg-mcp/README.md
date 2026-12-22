# `@apikeg/mcp`

A small bridge that connects MCP clients that only support local (stdio) servers to [API Keg](https://apikeg.com), which has 95 tools across 34 services.

> Claude Code, Cursor, VS Code and most other clients can connect to `https://apikeg.com/mcp` directly. They do not need this package. See the [quick start](https://apikeg.com/quickstart).

## Removes secrets before sending

Logs and network captures often contain keys, cookies and passwords. The package replaces them with `[REDACTED:<type>]` on your computer, so they are not sent to API Keg. It does this for two tools, called directly or through `call_apikeg_tool`:

- `cluster_logs`: the values of named secrets, such as `password=` or `DB_PASSWORD`, private keys, passwords in URLs, and known key formats
- `distill_har_capture`: credential headers, cookies, query and form parameters, JSON fields and known key formats. Fields the tool does not use, such as cookie lists and socket messages, are not sent at all.

The [full list](https://apikeg.com/data-handling#har-redaction) is the one the service itself uses. A secret with an unusual name or format can be missed, so remove live credentials yourself where you can. Input to other tools is sent as it is.

To switch this off, add `--no-local-redact` to `args`, or set `APIKEG_LOCAL_REDACT` to `false`.

## Set up

The package is not on npm yet, so run it from a copy of this repository:

```bash
git clone https://github.com/doco-studios/apikeg-mcp.git
```

Then add it to your client's configuration, with the full path to the file:

```json
{
  "mcpServers": {
    "apikeg": {
      "command": "node",
      "args": ["/path/to/apikeg-mcp/packages/apikeg-mcp/bin/apikeg-mcp.mjs"],
      "env": {
        "APIKEG_API_KEY": "ak_live_YOUR_KEY"
      }
    }
  }
}
```

It needs Node.js 20 or later.

## Options

Without options, it connects to the main server, which reaches every tool. To load fewer tools directly, add one of these to `args`:

- `--bundle=audio`: `listen`
- `--bundle=coding`: `context-crush`, `spec-slice`, `trace-diet`, `hook-sink`, `vendor-status`, `tool-scout`, `signed-proof`
- `--bundle=revops`: `crm-cleanse`, `domain-deliverability`, `corp-registry`, `site-intel`, `job-radar`
- `--bundle=docs`: `office-template`, `pdf-forge`, `sheet-sql`, `doc-redline`, `chart-viz`, `calendar-ics`, `doc-read`, `remote-slice`, `source-check`
- `--bundle=web`: `dom-harvest`, `live-page`, `seo-graph`, `whois-rdap`, `open-dev`, `news-pulse`
- `--bundle=commerce`: `product-intel`, `barcode-pass`, `geo-places`, `civic-property`
- `--service=<name>`: one service, such as `--service=sheet-sql`
- `--playground`: no key needed, 10 free calls a day with small inputs
- `--no-local-redact`: send logs and network captures without removing secrets first

## Keys

Get a key at [apikeg.com/account](https://apikeg.com/account). A live key (`ak_live_`) needs a plan: $5/mo for $15 credit, $20/mo for $80 credit, or $100/mo for $500 credit. A test key (`ak_test_`) is free and returns example results.
