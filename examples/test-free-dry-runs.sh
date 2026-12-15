#!/usr/bin/env bash
set -euo pipefail

echo '=== 1. Free Live Webhook Inbox Provisioning ($0.00, no API key required) ==='
curl -sS -X POST "https://hook-sink.apikeg.com/v1/create-inbox" \
  -H "Content-Type: application/json" \
  -d '{"provider":"stripe","ttlSeconds":900}'
echo -e "\n"

echo '=== 2. Free Schema Dry-Run: Trace Diet Log Clustering ($0.00) ==='
curl -sS -X POST "https://trace-diet.apikeg.com/v1/cluster-logs?dry_run=true" \
  -H "Content-Type: application/json" \
  -d '{"logs":"2026-12-15T08:00:01Z ERROR [db] Deadlock tx=1\n2026-12-15T08:00:02Z ERROR [db] Deadlock tx=2"}'
echo -e "\n"

echo '=== 3. Free Schema Dry-Run: Sheet SQL Query ($0.00) ==='
curl -sS -X POST "https://sheet-sql.apikeg.com/v1/query-tabular-data?dry_run=true" \
  -H "Content-Type: application/json" \
  -d '{"tables":{"sales":"region,amount\nUS,1200\nEU,850"},"sql":"SELECT region, SUM(amount) AS total FROM sales GROUP BY region"}'
echo -e "\n"

echo '=== 4. Free Schema Dry-Run: Job Radar Company Open Jobs ($0.00) ==='
curl -sS -X POST "https://job-radar.apikeg.com/v1/get-company-open-jobs?dry_run=true" \
  -H "Content-Type: application/json" \
  -d '{"company_domain":"stripe.com"}'
echo -e "\n"

echo '=== 5. Free Discovery: MCP tools/list over Streamable HTTP ($0.00) ==='
curl -sS -X POST "https://trace-diet.apikeg.com/mcp" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | head -c 400
echo -e "\n\nAll free discovery & dry-run checks completed."
