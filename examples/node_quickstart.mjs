#!/usr/bin/env node
// Zero-dependency Node.js 20+ / TypeScript quickstart for API Keg REST & Streamable HTTP MCP.

const API_KEY = process.env.APIKEG_API_KEY || "";

async function postJson(url, payload, bearerKey = "") {
  const headers = { "Content-Type": "application/json", Accept: "application/json" };
  if (bearerKey) headers.Authorization = `Bearer ${bearerKey}`;
  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });
  return res.json();
}

console.log("1) Free Webhook Inbox ($0.00, zero signup):");
console.log(
  await postJson("https://hook-sink.apikeg.com/v1/create-inbox", {
    provider: "github",
    ttlSeconds: 900,
  }),
);

const querySuffix = API_KEY ? "" : "?dry_run=true";
console.log(`\n2) Sheet SQL Join (${API_KEY ? "live" : "free ?dry_run=true"}):`);
console.log(
  await postJson(
    `https://sheet-sql.apikeg.com/v1/query-tabular-data${querySuffix}`,
    {
      coerceCurrencyNumbers: true,
      tables: {
        orders: 'order_id,customer_id,amount\n101,c1,"$1,250.50"\n102,c1,"$749.50"',
        customers: [{ id: "c1", name: "Acme Corp", region: "US" }],
      },
      sql: "SELECT c.name, SUM(o.amount) AS total_spend FROM customers c JOIN orders o ON c.id = o.customer_id GROUP BY c.id",
    },
    API_KEY,
  ),
);
