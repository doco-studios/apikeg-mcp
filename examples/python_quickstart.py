#!/usr/bin/env python3
"""Standard-library Python 3 quickstart for API Keg REST & Streamable HTTP MCP endpoints."""

import json
import os
import urllib.request

API_KEY = os.environ.get("APIKEG_API_KEY", "")


def post_json(url: str, payload: dict, bearer_key: str = "") -> dict:
    headers = {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "User-Agent": "apikeg-python-quickstart",
    }
    if bearer_key:
        headers["Authorization"] = f"Bearer {bearer_key}"
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers=headers,
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.loads(resp.read().decode("utf-8"))


if __name__ == "__main__":
    print("1) Provisioning free temporary webhook inbox ($0.00, no key needed)...")
    inbox = post_json(
        "https://hook-sink.apikeg.com/v1/create-inbox",
        {"provider": "stripe", "ttlSeconds": 900},
    )
    print(json.dumps(inbox, indent=2))

    print("\n2) Listing tools over Streamable HTTP MCP ($0.00)...")
    mcp_tools = post_json(
        "https://site-intel.apikeg.com/mcp",
        {"jsonrpc": "2.0", "id": 1, "method": "tools/list"},
    )
    tool_names = [t["name"] for t in mcp_tools.get("result", {}).get("tools", [])]
    print("site-intel MCP tools:", tool_names)

    print("\n3) Running B2B Company -> Domain lookup (dry_run unless APIKEG_API_KEY is set)...")
    suffix = "" if API_KEY else "?dry_run=true"
    domain_res = post_json(
        f"https://corp-registry.apikeg.com/v1/resolve-company-domain{suffix}",
        {"companyName": "Bayerische Motoren Werke AG", "country": "DE"},
        bearer_key=API_KEY,
    )
    print(json.dumps(domain_res, indent=2))
