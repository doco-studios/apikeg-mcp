# `@apikeg/mcp`

Thin stdio-to-Streamable-HTTP MCP bridge for **[API Keg](https://apikeg.com)** (69 deterministic tools across 26 services).

> **Note:** Clients supporting remote Streamable HTTP MCP (Claude Code, Cursor, Windsurf, VS Code, Claude Desktop) can connect directly to `https://apikeg.com/mcp` with zero local package install. Use `@apikeg/mcp` for stdio-only MCP hosts.

## Usage

```json
{
  "mcpServers": {
    "apikeg": {
      "command": "npx",
      "args": ["-y", "@apikeg/mcp"],
      "env": {
        "APIKEG_API_KEY": "ak_live_YOUR_KEY"
      }
    }
  }
}
```

### Curated Vertical Bundles & Single-Service Mode

- `--bundle=coding` — `spec-slice`, `trace-diet`, `context-crush`, `hook-sink`, `open-dev`
- `--bundle=docs` — `office-template`, `sheet-sql`, `pdf-forge`, `doc-redline`, `chart-viz`
- `--bundle=revops` — `crm-cleanse`, `domain-deliverability`, `mail-preflight`, `corp-registry`, `job-radar`
- `--bundle=web` — `dom-harvest`, `site-intel`, `seo-graph`, `whois-rdap`, `news-pulse`
- `--bundle=commerce` — `product-intel`, `barcode-pass`, `geo-places`, `civic-property`, `calendar-ics`, `resume-parse`
- `--service=<slug>` — Connect a single service such as `--service=sheet-sql`

Get a verified-email `ak_live_...` key at [https://apikeg.com/account](https://apikeg.com/account) (**3 free calls per API endpoint every 24 hours**, plus optional `$5` / `$20` / `$100` All-Access monthly credit pools across all 26 APIs).
