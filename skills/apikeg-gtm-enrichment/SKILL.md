---
name: apikeg-gtm-enrichment
description: Enrich company names to verified domains, inspect website tech stacks and contacts, verify batch email deliverability, audit SPF/DMARC, and deduplicate CRM lists.
---

# API Keg GTM & RevOps Enrichment Skill

Use these deterministic API Keg endpoints (`Authorization: Bearer $APIKEG_API_KEY`) for B2B prospect research, CRM cleanup, and outbound deliverability QA:

1. **Company Name -> Domain & Registry IDs** -> `resolve_company_domain` (`https://corp-registry.apikeg.com/v1/resolve-company-domain`). Resolves legal names (e.g. `"Bayerische Motoren Werke AG"`) to canonical domains with LEI/CIK/Wikidata IDs.
2. **Domain -> Tech Stack, Verified Contacts & Technical SEO** -> `detect_company_tech_stack`, `extract_website_contacts`, or `audit_site_seo` (`https://site-intel.apikeg.com/mcp`).
3. **Domain Registration & DNSSEC Posture** -> `lookup_domain_whois` (`https://whois-rdap.apikeg.com/v1/lookup-domain-whois`).
4. **Email Verification & Sender SPF/DMARC/BIMI Audit** -> `verify_email_deliverability`, `verify_email_batch`, and `audit_sender_domain` (`https://domain-deliverability.apikeg.com/mcp`).
5. **Phone E.164 Validation & Fuzzy CRM Deduplication** -> `validate_phone_number`, `cleanse_contact_batch`, and `compare_contact_pair` (`https://crm-cleanse.apikeg.com/mcp`).
6. **Pre-Send HTML Email QA (Gmail 102KB Clipping & Dark Mode)** -> `audit_email_template` and `extract_plain_text_fallback` (`https://mail-preflight.apikeg.com/mcp`).
