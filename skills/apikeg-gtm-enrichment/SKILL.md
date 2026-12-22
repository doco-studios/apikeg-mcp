---
name: apikeg-gtm-enrichment
description: Enrich companies, hierarchies, hiring signals, SEO metrics, postal addresses, and news; inspect website tech stacks and contacts; check email addresses and domains; and deduplicate CRM lists.
---

# API Keg GTM & RevOps Enrichment Skill

Use these deterministic API Keg endpoints (`Authorization: Bearer $APIKEG_API_KEY`) for B2B prospect research, hiring & market signals, CRM cleanup, and outbound deliverability QA:

1. **Company Domain, Hierarchy, Firmographics & Headcount** -> `resolve_company_domain`, `get_company_hierarchy`, `enrich_company_profile`, `find_similar_companies`, `discover_companies`, and `estimate_company_headcount` (`https://corp-registry.apikeg.com/mcp`).
2. **Hiring Signals, Open ATS Roles & Leadership Changes** -> `search_job_postings`, `get_company_open_jobs`, `get_job_posting_details`, `find_similar_jobs`, and `track_leadership_changes` (`https://job-radar.apikeg.com/mcp`).
3. **Domain -> Tech Stack, Published Contacts & Technical SEO** -> `detect_company_tech_stack`, `extract_website_contacts`, or `audit_site_seo` (`https://site-intel.apikeg.com/mcp`).
4. **SEO Estimates & Links from Wikimedia Pages** -> `get_domain_authority`, `list_domain_backlinks`, `estimate_website_traffic`, `research_keyword_metrics`, and `find_related_keywords` (`https://seo-graph.apikeg.com/mcp`).
5. **Postal Address Validation & Local Business Search** -> `validate_postal_address`, `autocomplete_address`, and `search_local_businesses` (`https://geo-places.apikeg.com/mcp`).
6. **Recent News & Entity Search** -> `search_news_articles` (`https://news-pulse.apikeg.com/v1/search-news-articles`).
7. **Domain Registration & DNSSEC Posture** -> `lookup_domain_whois` (`https://whois-rdap.apikeg.com/v1/lookup-domain-whois`).
8. **Email Address and Domain Checks (not the mailbox) & Sender SPF/DMARC/BIMI Audit** -> `verify_email_deliverability`, `verify_email_batch`, and `audit_sender_domain` (`https://domain-deliverability.apikeg.com/mcp`).
9. **Phone E.164 Validation & Fuzzy CRM Deduplication** -> `validate_phone_number`, `cleanse_contact_batch`, and `compare_contact_pair` (`https://crm-cleanse.apikeg.com/mcp`).
10. **Pre-Send HTML Email QA (Gmail 102KB Clipping & Dark Mode)** -> `audit_email_template` and `extract_plain_text_fallback` (`https://mail-preflight.apikeg.com/mcp`).
