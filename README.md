# API Keg: remote MCP servers and REST APIs for AI agents

[![Website](https://img.shields.io/badge/Website-apikeg.com-0284c7)](https://apikeg.com)
[![Playground](https://img.shields.io/badge/Playground-no_key_needed-15803d)](https://apikeg.com/playground)
[![MCP](https://img.shields.io/badge/MCP-Streamable_HTTP-7c3aed)](https://apikeg.com/quickstart)
[![x402](https://img.shields.io/badge/x402-USDC_on_Base-0052ff)](https://apikeg.com/x402)
[![License: MIT](https://img.shields.io/badge/License-MIT-slate.svg)](./LICENSE)

[API Keg](https://apikeg.com) gives AI agents and workflows 95 tools across 34 services. Use them through one remote MCP server or as REST APIs, with nothing to install.

This repository has MCP configurations, agent skills, n8n templates and examples. API Keg and this GitHub organization are run by [DOCO LLC](https://apikeg.com/about), a California company.

## Try it without a key

The [playground](https://apikeg.com/playground) covers 34 tools with small inputs. You get 10 free calls a day.

```bash
# Over REST
curl -X POST https://barcode-pass.apikeg.com/playground/validate-gtin-check-digit \
  -H "Content-Type: application/json" \
  -d '{"value":"4006381333931"}'

# In Claude Code
claude mcp add --transport http apikeg-playground "https://apikeg.com/mcp?playground=1"
```

These are also free, and need no key:

- **Webhook inboxes.** `create_inbox` gives you a temporary URL that captures webhooks.
- **Dry runs.** Add `?dry_run=true` to any REST address to check your input.
- **Listing tools** on any MCP server.

## Set up with a key

Give your agent this prompt:

```text
Set up API Keg for me. Read https://apikeg.com/llms-full.txt and follow its setup steps for the app you run in.
```

Or do it yourself. Get a key from [apikeg.com/account](https://apikeg.com/account), then connect. In Claude Code:

```bash
claude mcp add --transport http apikeg https://apikeg.com/mcp --header "Authorization: Bearer ak_live_..."
```

The [quick start](https://apikeg.com/quickstart) covers Cursor, VS Code, Codex and other clients. You can also copy a file from [`configs/`](./configs/).

The main server exposes 3 tools: `list_apikeg_tools`, `describe_apikeg_tool` and `call_apikeg_tool`. Together they reach every API Keg tool without filling your context window. To load tools directly, use a bundle: `?bundle=audio`, `?bundle=coding`, `?bundle=revops`, `?bundle=docs`, `?bundle=web`, `?bundle=commerce`.

Every account also has a test key (`ak_test_`). It returns fixed example results and is never charged.

## Pricing

- **Starter:** $5/mo for $15 of credit
- **Growth:** $20/mo for $80 of credit
- **Scale:** $100/mo for $500 of credit
- **Per call with x402:** $0.002–$0.125 in USDC on Base, with no account

Plan credit works with every tool. When it runs out, calls stop until it renews, so there are no overage charges. Calls that return an error are not charged. See [pricing](https://apikeg.com/pricing).

### Controls for agents that spend money

- Give each agent its own key, with a [monthly cap](https://apikeg.com/api-keys).
- Send `X-Max-Price` to refuse a call that costs more than you allow.
- Send `Idempotency-Key` to retry safely. See [spending safely](https://apikeg.com/spending-safely).

### Pay per call with x402

```ts
import { wrapFetchWithPayment, x402Client } from "@x402/fetch";
import { registerExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";

const signer = privateKeyToAccount(process.env.EVM_PRIVATE_KEY as `0x${string}`);
const client = new x402Client();
registerExactEvmScheme(client, { signer });
const fetchWithPay = wrapFetchWithPayment(fetch, client);

const res = await fetchWithPay("https://barcode-pass.apikeg.com/v1/generate-barcode", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ format: "ean13", value: "4006381333931" }),
});
console.log(await res.json());
```

Use a separate wallet with a small balance. x402 also works over MCP, and there is a Python version. See the [x402 guide](https://apikeg.com/x402).

## All services

Each service has its own MCP server at `https://<service>.apikeg.com/mcp`. Each tool is also a REST endpoint: `query_tabular_data` is `POST https://sheet-sql.apikeg.com/v1/query-tabular-data`.

### Audio & Music

| Service | Tools | Price per call |
| :--- | :--- | :--- |
| [listen](https://listen.apikeg.com) | `compute_fft`, `analyze_spectrum`, `detect_tempo_and_key`, `measure_loudness`, `extract_midi_notes`, `compare_to_reference`, `transcribe_audio` | $0.005–$0.125 |

### Developer Tools & Agent Context

| Service | Tools | Price per call |
| :--- | :--- | :--- |
| [context-crush](https://context-crush.apikeg.com) | `compact_transcript`, `compact_email_thread`, `compact_workspace_export` | $0.005–$0.025 |
| [spec-slice](https://spec-slice.apikeg.com) | `slice_openapi_spec`, `slice_graphql_schema`, `validate_api_request` | $0.005 |
| [trace-diet](https://trace-diet.apikeg.com) | `distill_har_capture`, `cluster_logs` | $0.01–$0.04 |
| [hook-sink](https://hook-sink.apikeg.com) | `create_inbox`, `inspect_inbox_events`, `verify_webhook_signature`, `replay_event` | Free or $0.002–$0.015 |
| [vendor-status](https://vendor-status.apikeg.com) | `check_vendor_status` | $0.005 |
| [tool-scout](https://tool-scout.apikeg.com) | `find_paid_tools`, `find_site_access`, `compare_mcp_server` | $0.005–$0.01 |
| [signed-proof](https://signed-proof.apikeg.com) | `witness_page`, `check_deliverable`, `verify_signed_record` | Free or $0.01 |

### Documents, Sheets & Charts

| Service | Tools | Price per call |
| :--- | :--- | :--- |
| [office-template](https://office-template.apikeg.com) | `merge_office_template`, `extract_office_markdown` | $0.01–$0.02 |
| [pdf-forge](https://pdf-forge.apikeg.com) | `render_document_pdf`, `inspect_pdf_document` | $0.005–$0.02 |
| [doc-redline](https://doc-redline.apikeg.com) | `diff_documents`, `diff_tables` | $0.01 |
| [sheet-sql](https://sheet-sql.apikeg.com) | `query_tabular_data`, `build_xlsx_workbook` | $0.01–$0.05 |
| [chart-viz](https://chart-viz.apikeg.com) | `render_chart`, `render_kpi_card` | $0.005–$0.01 |
| [doc-read](https://doc-read.apikeg.com) | `read_document` | $0.005 |
| [remote-slice](https://remote-slice.apikeg.com) | `query_remote_table` | $0.01 |
| [source-check](https://source-check.apikeg.com) | `check_claims`, `check_references`, `check_figures` | $0.005–$0.01 |

### Email, Domains & Calendar

| Service | Tools | Price per call |
| :--- | :--- | :--- |
| [domain-deliverability](https://domain-deliverability.apikeg.com) | `verify_email_deliverability`, `verify_email_batch`, `audit_sender_domain` | $0.005–$0.0625 |
| [mail-preflight](https://mail-preflight.apikeg.com) | `audit_email_template`, `extract_plain_text_fallback` | $0.002–$0.015 |
| [whois-rdap](https://whois-rdap.apikeg.com) | `lookup_domain_whois` | $0.005–$0.025 |
| [calendar-ics](https://calendar-ics.apikeg.com) | `generate_calendar_invite`, `validate_ics_payload` | $0.002–$0.005 |

### Companies, Contacts & Hiring

| Service | Tools | Price per call |
| :--- | :--- | :--- |
| [crm-cleanse](https://crm-cleanse.apikeg.com) | `validate_phone_number`, `cleanse_contact_batch`, `compare_contact_pair` | $0.002–$0.05 |
| [corp-registry](https://corp-registry.apikeg.com) | `resolve_company_domain`, `get_company_hierarchy`, `enrich_company_profile`, `find_similar_companies`, `discover_companies`, `estimate_company_headcount` | $0.005–$0.075 |
| [job-radar](https://job-radar.apikeg.com) | `search_job_postings`, `get_company_open_jobs`, `get_job_posting_details`, `find_similar_jobs`, `track_leadership_changes` | $0.005–$0.015 |
| [resume-parse](https://resume-parse.apikeg.com) | `parse_resume` | $0.025 |

### Web, SEO & News

| Service | Tools | Price per call |
| :--- | :--- | :--- |
| [dom-harvest](https://dom-harvest.apikeg.com) | `scrape_webpage`, `harvest_page_structures`, `extract_by_schema` | $0.005–$0.015 |
| [site-intel](https://site-intel.apikeg.com) | `detect_company_tech_stack`, `extract_website_contacts`, `audit_site_seo` | $0.005–$0.015 |
| [seo-graph](https://seo-graph.apikeg.com) | `get_domain_authority`, `list_domain_backlinks`, `estimate_website_traffic`, `research_keyword_metrics`, `find_related_keywords` | $0.005–$0.103 |
| [news-pulse](https://news-pulse.apikeg.com) | `search_news_articles` | $0.005 |
| [open-dev](https://open-dev.apikeg.com) | `get_bluesky_profile`, `list_bluesky_posts`, `search_hacker_news`, `get_hacker_news_comments` | $0.005–$0.0375 |
| [live-page](https://live-page.apikeg.com) | `read_live_page`, `xray_page`, `audit_page_layout`, `check_deployment`, `read_page_changes`, `get_brand_kit` | $0.005–$0.01 |

### Commerce, Places & Property

| Service | Tools | Price per call |
| :--- | :--- | :--- |
| [product-intel](https://product-intel.apikeg.com) | `extract_ecommerce_product`, `lookup_product_barcode` | $0.005–$0.054 |
| [barcode-pass](https://barcode-pass.apikeg.com) | `generate_barcode`, `generate_label_sheet`, `validate_gtin_check_digit` | $0.002–$0.04 |
| [geo-places](https://geo-places.apikeg.com) | `validate_postal_address`, `autocomplete_address`, `search_local_businesses` | $0.005 |
| [civic-property](https://civic-property.apikeg.com) | `estimate_property_rent` | $0.015 |

SEO, rent and headcount figures are estimates, and the results say so. Email checks test the address and its domain, not the mailbox.

## What is in this repository

- **[`configs/`](./configs/)**: MCP configurations for the main server, the playground, every service, and smaller groups
- **[`skills/`](./skills/)**: `SKILL.md` files that tell an agent when to use API Keg
- **[`n8n-workflows/`](./n8n-workflows/)**: templates for company lookup, SQL to Excel, Word proposals, email checks and résumés
- **[`examples/`](./examples/)**: shell, Python and Node.js scripts that run without a key
- **[`packages/apikeg-mcp/`](./packages/apikeg-mcp/)**: a bridge for MCP clients that only support local (stdio) servers. It also removes known secrets from logs and network captures before sending them

To use an n8n template, import it and create a **Header Auth** credential named `Authorization` with the value `Bearer ak_live_...`. Then select it in each HTTP Request node.

## Data

We do not save the content of your requests or responses, with two exceptions. Webhooks sent to a `hook-sink` inbox are held until the inbox expires, at most 24 hours. If you send `find_similar_companies` a `dedupeSessionId`, the domains it has returned are held for up to 6 hours. We do not use your data to train AI models. See [data handling](https://apikeg.com/data-handling).

## Listed on

Every service is in the [official MCP registry](https://registry.modelcontextprotocol.io) under `com.apikeg`. Glama scores the servers independently:

| Server | Glama score |
| :--- | :--- |
| hook-sink | [![HookSink score](https://glama.ai/mcp/connectors/com.apikeg/hook-sink/badges/score.svg)](https://glama.ai/mcp/connectors/com.apikeg/hook-sink) |
| trace-diet | [![Trace Diet score](https://glama.ai/mcp/connectors/com.apikeg/trace-diet/badges/score.svg)](https://glama.ai/mcp/connectors/com.apikeg/trace-diet) |
| spec-slice | [![Spec Slice score](https://glama.ai/mcp/connectors/com.apikeg/spec-slice/badges/score.svg)](https://glama.ai/mcp/connectors/com.apikeg/spec-slice) |
| context-crush | [![Context Crush score](https://glama.ai/mcp/connectors/com.apikeg/context-crush/badges/score.svg)](https://glama.ai/mcp/connectors/com.apikeg/context-crush) |
| site-intel | [![Site Intel score](https://glama.ai/mcp/connectors/com.apikeg/site-intel/badges/score.svg)](https://glama.ai/mcp/connectors/com.apikeg/site-intel) |
| office-template | [![Office Template score](https://glama.ai/mcp/connectors/com.apikeg/office-template/badges/score.svg)](https://glama.ai/mcp/connectors/com.apikeg/office-template) |
| sheet-sql | [![Sheet SQL score](https://glama.ai/mcp/connectors/com.apikeg/sheet-sql/badges/score.svg)](https://glama.ai/mcp/connectors/com.apikeg/sheet-sql) |
| pdf-forge | [![PDF Forge score](https://glama.ai/mcp/connectors/com.apikeg/pdf-forge/badges/score.svg)](https://glama.ai/mcp/connectors/com.apikeg/pdf-forge) |

## Links

[Quick start](https://apikeg.com/quickstart) · [Docs](https://apikeg.com/docs) · [Use cases](https://apikeg.com/use-cases) · [Errors](https://apikeg.com/errors) · [Status](https://apikeg.com/status) · [Releases](https://apikeg.com/releases) · [llms.txt](https://apikeg.com/llms.txt) · [Postman collection](https://apikeg.com/postman/collection.json)

Questions: see the [contact page](https://apikeg.com/contact). To report a vulnerability, see the [security policy](./SECURITY.md).
