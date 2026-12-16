---
name: apikeg-context-compaction
description: Compress transcripts, email threads, Slack/Jira exports, OpenAPI/GraphQL schemas, HAR captures, and large log streams by 80-98% using API Keg deterministic endpoints.
---

# API Keg Context & Spec Compaction

Connect the coding bundle MCP server (`https://apikeg.com/mcp?bundle=coding`) or call REST endpoints directly (append `?dry_run=true` to validate payloads at `$0.00`):

- **Transcripts / Emails / Slack & Jira Exports:** `https://context-crush.apikeg.com/llms.txt` (`POST /v1/compact-transcript`, `/v1/compact-email-thread`, `/v1/compact-workspace-export` — `$0.001-$0.005`)
- **OpenAPI 3.x / Swagger 2.0 / GraphQL SDL Subgraphs:** `https://spec-slice.apikeg.com/llms.txt` (`POST /v1/slice-openapi-spec`, `/v1/slice-graphql-schema` — `$0.001`)
- **Chrome HAR & Log Streams:** `https://trace-diet.apikeg.com/llms.txt` (`POST /v1/distill-har-capture`, `/v1/cluster-logs` — `$0.002-$0.008`)

Authenticate per call via `HTTP 402` (`x402` v2 USDC on Base) or `Authorization: Bearer ak_live_...` from `https://apikeg.com/account`.
