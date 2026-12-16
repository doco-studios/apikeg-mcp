# API Keg — Remote MCP Servers & Deterministic REST APIs for AI Agents

[![Website](https://img.shields.io/badge/Catalog-apikeg.com-0284c7)](https://apikeg.com)
[![x402 Protocol](https://img.shields.io/badge/x402_v2-USDC_on_Base-0052ff)](https://apikeg.com/.well-known/api-catalog)
[![Use Cases](https://img.shields.io/badge/Use_Cases-100%2B_Intents-15803d)](https://apikeg.com/use-cases)
[![MCP Transport](https://img.shields.io/badge/MCP-Streamable_HTTP-7c3aed)](https://apikeg.com/llms.txt)
[![License: MIT](https://img.shields.io/badge/License-MIT-slate.svg)](./LICENSE)

Official configuration presets, `@apikeg/mcp` stdio bridge, installable Agent `SKILL.md` packs, n8n workflow templates, and `x402` / `curl` examples for **[API Keg](https://apikeg.com)** — 26 stateless **REST APIs** (69 tools) and **remote Streamable HTTP MCP servers** (`https://apikeg.com/mcp` unified router + `https://<service>.apikeg.com/mcp`) built for tasks where LLMs waste massive context or fail on binary files and exact math.

- **Unified 1-URL MCP Hub:** Connect `https://apikeg.com/mcp` once for progressive 3-tool discovery across all 69 tools, or use curated vertical bundles (`?bundle=coding`, `?bundle=docs`, `?bundle=revops`, `?bundle=web`, `?bundle=commerce`).
- **3 Free Calls / Endpoint / 24h + Free `?dry_run=true`:** Every verified-email account (`ak_live_...` API key or MCP OAuth 2.1 login from [apikeg.com/account](https://apikeg.com/account)) includes **3 free live calls every 24 hours on every API endpoint** across all 26 APIs—plus unlimited free `?dry_run=true` schema validation and free `hook-sink` inbox creation (`$0.00`).
- **Pay-per-call `x402` or Unified All-Access credit pool:** Pay per request with zero signup via `HTTP 402` (`x402` v2 `USDC` on Base), or activate an **All-Access** monthly credit pool covering all 26 APIs (`$5/mo` Starter = `$6.00` credit; `$20/mo` Growth = `$28.00` credit; `$100/mo` Scale = `$160.00` credit).
- **Stateless privacy:** Transformation payloads are processed transiently—never stored to train AI models.

---

## Quickstart (60 Seconds)

### 1. Try Free Right Now (Zero API Key Needed)

Create a live temporary webhook capture URL (`$0.00` free) or validate any endpoint schema with `?dry_run=true`:

```bash
# Free ($0.00): Provision a temporary Stripe/GitHub/Slack webhook inbox
curl -sS -X POST "https://hook-sink.apikeg.com/v1/create-inbox" \
  -H "Content-Type: application/json" \
  -d '{"provider":"stripe","ttlSeconds":3600}'

# Free ($0.00): Dry-run schema check on 50K-line log clustering
curl -sS -X POST "https://trace-diet.apikeg.com/v1/cluster-logs?dry_run=true" \
  -H "Content-Type: application/json" \
  -d '{"logs":"2026-12-15T08:00:01Z ERROR [db] Deadlock tx=1\n2026-12-15T08:00:02Z ERROR [db] Deadlock tx=2"}'
```

### 2. Connect to Claude Code, Cursor, Windsurf, or Claude Desktop

Connect the **Unified Meta-MCP Hub** (recommended—exposes all 69 tools via 3 compact discovery/execution tools) or curated bundles in **Claude Code**:

```bash
# Unified Hub (all 26 APIs & 69 tools via progressive discovery)
claude mcp add --transport http apikeg https://apikeg.com/mcp

# Or curated direct-tool vertical bundles:
claude mcp add --transport http apikeg-coding "https://apikeg.com/mcp?bundle=coding"
claude mcp add --transport http apikeg-docs "https://apikeg.com/mcp?bundle=docs"
claude mcp add --transport http apikeg-revops "https://apikeg.com/mcp?bundle=revops"
```

Or drop any preset from [`./configs/`](./configs/) into `.mcp.json` / `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "apikeg-hook-sink": {
      "type": "streamable-http",
      "url": "https://hook-sink.apikeg.com/mcp"
    },
    "apikeg-trace-diet": {
      "type": "streamable-http",
      "url": "https://trace-diet.apikeg.com/mcp",
      "headers": {
        "Authorization": "Bearer ${APIKEG_API_KEY}"
      }
    }
  }
}
```
*(Clients supporting MCP OAuth 2.1 can omit `headers` and authenticate interactively in the browser.)*

### 3. Pay Per Request over HTTP 402 (`x402` v2 Base USDC — Zero Signup)

Every paid REST endpoint answers unauthenticated requests with `HTTP 402` and a Base64 `PAYMENT-REQUIRED` header (`x402Version: 2`, Base mainnet `eip155:8453`, USDC `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`, settled gaslessly via the Coinbase CDP facilitator). Any `x402` v2 client (`@x402/fetch`, `x402-axios`, Coinbase AgentKit, or EIP-3009 wallet signer) pays automatically with zero API keys:

```ts
import { wrapFetchWithPayment, x402Client } from "@x402/fetch";
import { registerExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";

const client = new x402Client();
registerExactEvmScheme(client, { signer: privateKeyToAccount(process.env.EVM_PRIVATE_KEY as `0x${string}`) });
const fetchWithPay = wrapFetchWithPayment(fetch, client);

const res = await fetchWithPay("https://open-dev.apikeg.com/v1/search-hacker-news", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ query: "x402", limit: 5 }),
});
console.log(await res.json());
```

Every `https://<service>.apikeg.com` origin publishes machine-readable discovery manifests at `/.well-known/x402.json` (with Bazaar input/output JSON Schemas), `/openapi.json`, `/llms.txt`, and `/.well-known/mcp.json`. Failed or invalid requests (`4xx`/`5xx`) never settle payment (`$0.00`).

---

## All 26 Remote MCP Servers & REST APIs

### Pack 1: Coding, Open Dev & Context Compaction (Cut Token Burn 85–99%)
| Service | Remote MCP Endpoint | Key Tools (`POST /v1/<kebab-name>`) | Unit Price |
| :--- | :--- | :--- | :--- |
| **[Trace Diet](https://trace-diet.apikeg.com)** | `https://trace-diet.apikeg.com/mcp` | `distill_har_capture`, `cluster_logs` | `$0.002–$0.008` |
| **[Spec Slice](https://spec-slice.apikeg.com)** | `https://spec-slice.apikeg.com/mcp` | `slice_openapi_spec`, `slice_graphql_schema` | `$0.001` |
| **[Context Crush](https://context-crush.apikeg.com)** | `https://context-crush.apikeg.com/mcp` | `compact_transcript`, `compact_email_thread`, `compact_workspace_export` | `$0.001–$0.005` |
| **[HookSink](https://hook-sink.apikeg.com)** | `https://hook-sink.apikeg.com/mcp` | `create_inbox` (**Free**), `inspect_inbox_events`, `verify_webhook_signature`, `replay_event` | `$0.00` – `$0.003` |
| **[Open Dev](https://open-dev.apikeg.com)** | `https://open-dev.apikeg.com/mcp` | `get_bluesky_profile`, `list_bluesky_posts`, `search_hacker_news`, `get_hacker_news_comments` | `$0.0003–$0.0075` |

### Pack 2: GTM Enrichment, Hiring, SEO Graph & Email Deliverability
| Service | Remote MCP Endpoint | Key Tools (`POST /v1/<kebab-name>`) | Unit Price |
| :--- | :--- | :--- | :--- |
| **[Corp Registry](https://corp-registry.apikeg.com)** | `https://corp-registry.apikeg.com/mcp` | `resolve_company_domain`, `get_company_hierarchy`, `enrich_company_profile`, `find_similar_companies`, `discover_companies`, `estimate_company_headcount` | `$0.001–$0.015` |
| **[Job Radar](https://job-radar.apikeg.com)** | `https://job-radar.apikeg.com/mcp` | `search_job_postings`, `get_company_open_jobs`, `get_job_posting_details`, `find_similar_jobs`, `track_leadership_changes` | `$0.0008–$0.003` |
| **[Site Intel](https://site-intel.apikeg.com)** | `https://site-intel.apikeg.com/mcp` | `detect_company_tech_stack`, `extract_website_contacts`, `audit_site_seo` | `$0.001–$0.003` |
| **[SEO Graph](https://seo-graph.apikeg.com)** | `https://seo-graph.apikeg.com/mcp` | `get_domain_authority`, `list_domain_backlinks`, `estimate_website_traffic`, `research_keyword_metrics`, `find_related_keywords` | `$0.001–$0.0206` |
| **[Geo Places](https://geo-places.apikeg.com)** | `https://geo-places.apikeg.com/mcp` | `validate_postal_address`, `autocomplete_address`, `search_local_businesses` | `$0.0008–$0.001` |
| **[News Pulse](https://news-pulse.apikeg.com)** | `https://news-pulse.apikeg.com/mcp` | `search_news_articles` (real-time global news & entity search) | `$0.0008` |
| **[WHOIS & RDAP](https://whois-rdap.apikeg.com)** | `https://whois-rdap.apikeg.com/mcp` | `lookup_domain_whois` (lifecycle, registrar, DNSSEC, expiry) | `$0.0005–$0.005` |
| **[CRM Cleanse](https://crm-cleanse.apikeg.com)** | `https://crm-cleanse.apikeg.com/mcp` | `validate_phone_number`, `cleanse_contact_batch`, `compare_contact_pair` | `$0.0005–$0.01` |
| **[Domain Deliverability](https://domain-deliverability.apikeg.com)** | `https://domain-deliverability.apikeg.com/mcp` | `verify_email_deliverability`, `verify_email_batch`, `audit_sender_domain` | `$0.0005–$0.0125` |
| **[MailPreflight](https://mail-preflight.apikeg.com)** | `https://mail-preflight.apikeg.com/mcp` | `audit_email_template` (Gmail 102KB & dark mode), `extract_plain_text_fallback` | `$0.001–$0.003` |

### Pack 3: Office Documents, SQL Spreadsheets & Executive Reports
| Service | Remote MCP Endpoint | Key Tools (`POST /v1/<kebab-name>`) | Unit Price |
| :--- | :--- | :--- | :--- |
| **[Office Template](https://office-template.apikeg.com)** | `https://office-template.apikeg.com/mcp` | `merge_office_template` (`.docx`/`.pptx`), `extract_office_markdown` (`.docx`/`.pptx`/`.xlsx`) | `$0.002–$0.004` |
| **[Sheet SQL](https://sheet-sql.apikeg.com)** | `https://sheet-sql.apikeg.com/mcp` | `query_tabular_data` (SQL over CSV/JSON), `build_xlsx_workbook` | `$0.002–$0.01` |
| **[PDF Forge](https://pdf-forge.apikeg.com)** | `https://pdf-forge.apikeg.com/mcp` | `render_document_pdf` (with layout diagnostics), `inspect_pdf_document` | `$0.001–$0.004` |
| **[Doc Redline](https://doc-redline.apikeg.com)** | `https://doc-redline.apikeg.com/mcp` | `diff_documents` (CriticMarkup + `.docx` Track Changes), `diff_tables` | `$0.002` |
| **[Chart Viz](https://chart-viz.apikeg.com)** | `https://chart-viz.apikeg.com/mcp` | `render_chart` (waterfall, funnel, Gantt, bar, line), `render_kpi_card` | `$0.001–$0.002` |

### Pack 4: Web Extraction, E-Commerce, Recruiting, Real Estate & Logistics
| Service | Remote MCP Endpoint | Key Tools (`POST /v1/<kebab-name>`) | Unit Price |
| :--- | :--- | :--- | :--- |
| **[DOM Harvest](https://dom-harvest.apikeg.com)** | `https://dom-harvest.apikeg.com/mcp` | `scrape_webpage`, `harvest_page_structures`, `extract_by_schema` | `$0.001–$0.003` |
| **[Product Intel](https://product-intel.apikeg.com)** | `https://product-intel.apikeg.com/mcp` | `extract_ecommerce_product`, `lookup_product_barcode` (GTIN/UPC/EAN/ISBN) | `$0.001–$0.0108` |
| **[Resume Parse](https://resume-parse.apikeg.com)** | `https://resume-parse.apikeg.com/mcp` | `parse_resume` (PDF/DOCX/RTF/HTML/TXT -> structured JSON `<60ms`) | `$0.005` |
| **[Civic Property](https://civic-property.apikeg.com)** | `https://civic-property.apikeg.com/mcp` | `estimate_property_rent` (US residential rent & bedroom estimates) | `$0.003` |
| **[CalendarICS](https://calendar-ics.apikeg.com)** | `https://calendar-ics.apikeg.com/mcp` | `generate_calendar_invite`, `validate_ics_payload` (with auto-repair) | `$0.001` |
| **[Barcode Pass](https://barcode-pass.apikeg.com)** | `https://barcode-pass.apikeg.com/mcp` | `generate_barcode`, `generate_label_sheet` (Avery/Zebra), `validate_gtin_check_digit` | `$0.0005–$0.008` |

---

## Repository Contents

- **[`configs/`](./configs/)** — Drop-in `.mcp.json` bundles (`mcp-unified-hub.json`, All 26, Coding Token Diet, GTM Enrichment, Office & SQL).
- **[`packages/apikeg-mcp/`](./packages/apikeg-mcp/)** — `@apikeg/mcp` stdio-to-Streamable-HTTP bridge for stdio-only MCP clients.
- **[`skills/`](./skills/)** — Installable `SKILL.md` instructions for Claude Code, Cursor, Codex, and Antigravity.
- **[`n8n-workflows/`](./n8n-workflows/)** — 5 importable n8n workflow JSON templates for lead enrichment, CSV-to-XLSX reporting, `.docx` proposals, email deliverability gates, and resume intake.
- **[`examples/`](./examples/)** — Ready-to-run shell, Python (`examples/python_quickstart.py`), and Node.js (`examples/node_quickstart.mjs`) quickstarts testing free `?dry_run=true` validation, MCP `tools/list`, and free `hook-sink` inbox provisioning.

---

## Independent Registry, x402scan & Glama Verification

All **26 / 26** `com.apikeg/*` servers are verified in the **Official MCP Registry** (`registry.modelcontextprotocol.io`), indexed on **[x402scan](https://www.x402scan.com)**, and scored on **[Glama MCP Connectors](https://glama.ai/mcp/connectors)**, where you can browse tool schemas, check endpoint health scores, and test servers interactively in [Glama MCP Inspector](https://glama.ai/mcp/inspector):

| Connector | Glama Quality Score & Live Inspector |
| :--- | :--- |
| **HookSink** (`com.apikeg/hook-sink`) | [![HookSink MCP connector](https://glama.ai/mcp/connectors/com.apikeg/hook-sink/badges/score.svg)](https://glama.ai/mcp/connectors/com.apikeg/hook-sink) |
| **Trace Diet** (`com.apikeg/trace-diet`) | [![Trace Diet MCP connector](https://glama.ai/mcp/connectors/com.apikeg/trace-diet/badges/score.svg)](https://glama.ai/mcp/connectors/com.apikeg/trace-diet) |
| **Spec Slice** (`com.apikeg/spec-slice`) | [![Spec Slice MCP connector](https://glama.ai/mcp/connectors/com.apikeg/spec-slice/badges/score.svg)](https://glama.ai/mcp/connectors/com.apikeg/spec-slice) |
| **Context Crush** (`com.apikeg/context-crush`) | [![Context Crush MCP connector](https://glama.ai/mcp/connectors/com.apikeg/context-crush/badges/score.svg)](https://glama.ai/mcp/connectors/com.apikeg/context-crush) |
| **Site Intel** (`com.apikeg/site-intel`) | [![Site Intel MCP connector](https://glama.ai/mcp/connectors/com.apikeg/site-intel/badges/score.svg)](https://glama.ai/mcp/connectors/com.apikeg/site-intel) |
| **Office Template** (`com.apikeg/office-template`) | [![Office Template MCP connector](https://glama.ai/mcp/connectors/com.apikeg/office-template/badges/score.svg)](https://glama.ai/mcp/connectors/com.apikeg/office-template) |
| **Sheet SQL** (`com.apikeg/sheet-sql`) | [![Sheet SQL MCP connector](https://glama.ai/mcp/connectors/com.apikeg/sheet-sql/badges/score.svg)](https://glama.ai/mcp/connectors/com.apikeg/sheet-sql) |
| **PDF Forge** (`com.apikeg/pdf-forge`) | [![PDF Forge MCP connector](https://glama.ai/mcp/connectors/com.apikeg/pdf-forge/badges/score.svg)](https://glama.ai/mcp/connectors/com.apikeg/pdf-forge) |

## Links
- **Directory & Quickstart:** [https://apikeg.com](https://apikeg.com)
- **Integration Docs:** [https://apikeg.com/docs](https://apikeg.com/docs)
- **Pricing & Free Daily Quota:** [https://apikeg.com/pricing](https://apikeg.com/pricing)
- **API Keys & All-Access Plans:** [https://apikeg.com/account](https://apikeg.com/account)
- **Use-Case Finder:** [https://apikeg.com/use-cases](https://apikeg.com/use-cases)
- **Compact `llms.txt` (<5 KB) & Full Catalog:** [https://apikeg.com/llms.txt](https://apikeg.com/llms.txt) · [https://apikeg.com/llms-full.txt](https://apikeg.com/llms-full.txt)
