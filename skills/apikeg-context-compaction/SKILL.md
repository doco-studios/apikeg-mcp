---
name: apikeg-context-compaction
description: Compress transcripts, email threads, Slack/Jira exports, OpenAPI/GraphQL schemas, HAR captures, and large log streams with API Keg.
---

# API Keg Context & Spec Compaction

Connect the coding bundle MCP server (`https://apikeg.com/mcp?bundle=coding`) or call REST endpoints directly (append `?dry_run=true` to validate payloads at `$0.00`):

- **Transcripts / Emails / Slack & Jira Exports:** `https://context-crush.apikeg.com/llms.txt` (`POST /v1/compact-transcript`, `/v1/compact-email-thread`, `/v1/compact-workspace-export` — `$0.005–$0.025`)
- **OpenAPI 3.x / Swagger 2.0 / GraphQL SDL Subgraphs:** `https://spec-slice.apikeg.com/llms.txt` (`POST /v1/slice-openapi-spec`, `/v1/slice-graphql-schema` — `$0.005`)
- **Chrome HAR & Log Streams:** `https://trace-diet.apikeg.com/llms.txt` (`POST /v1/distill-har-capture`, `/v1/cluster-logs` — `$0.01–$0.04`)

Send an API key from `https://apikeg.com/account` as `Authorization: Bearer ak_live_...`, or pay per call with x402: `https://apikeg.com/x402.md`.
