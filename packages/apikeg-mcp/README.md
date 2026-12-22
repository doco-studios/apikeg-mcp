# `@apikeg/mcp`

A small bridge that connects MCP clients that only support local (stdio) servers to [API Keg](https://apikeg.com), which has 69 tools across 26 services.

> Claude Code, Cursor, VS Code and most other clients can connect to `https://apikeg.com/mcp` directly. They do not need this package. See the [quick start](https://apikeg.com/quickstart).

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

- `--bundle=coding`: `context-crush`, `spec-slice`, `trace-diet`, `hook-sink`
- `--bundle=revops`: `crm-cleanse`, `domain-deliverability`, `corp-registry`, `site-intel`, `job-radar`
- `--bundle=docs`: `office-template`, `pdf-forge`, `sheet-sql`, `doc-redline`, `chart-viz`, `calendar-ics`
- `--bundle=web`: `dom-harvest`, `seo-graph`, `whois-rdap`, `open-dev`, `news-pulse`
- `--bundle=commerce`: `product-intel`, `barcode-pass`, `geo-places`, `civic-property`
- `--service=<name>`: one service, such as `--service=sheet-sql`
- `--playground`: no key needed, 10 free calls a day with small inputs

## Keys

Get a key at [apikeg.com/account](https://apikeg.com/account). A live key (`ak_live_`) needs a plan: $5/mo for $15 credit, $20/mo for $80 credit, or $100/mo for $500 credit. A test key (`ak_test_`) is free and returns example results.
