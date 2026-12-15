---
name: apikeg-office-and-sql
description: Merge structured data into corporate .docx and .pptx templates, query CSV/JSON datasets with SQL, export formula-backed .xlsx workbooks, redline contracts, and render layout-checked PDFs.
---

# API Keg Office, PDF & Spreadsheet Skill

When working with binary Office documents, large tabular exports, or executive reports without a local Office/Python toolchain, delegate to API Keg (`Authorization: Bearer $APIKEG_API_KEY`):

1. **Populate `.docx` or `.pptx` Templates / Read Office Files to Markdown** -> `merge_office_template` (`POST https://office-template.apikeg.com/v1/merge-office-template`) preserves corporate styles, headers, and Slide Masters while filling `{{variables}}` and `{{#loop}}` table rows. Use `extract_office_markdown` to read incoming `.docx`/`.pptx`/`.xlsx` files cleanly.
2. **SQL Joins & Window Functions Over CSV/JSON + `.xlsx` Export** -> `query_tabular_data` and `build_xlsx_workbook` (`https://sheet-sql.apikeg.com/mcp`). Never compute sums or joins across >100 rows manually in-context.
3. **Layout-Checked PDF Rendering** -> `render_document_pdf` (`https://pdf-forge.apikeg.com/v1/render-document-pdf`) returns both the PDF 1.7 document and `layoutDiagnostics` so you can catch overflowing tables or sparse trailing pages.
4. **Contract & Catalog Diffing** -> `diff_documents` (supports `.docx` Track Changes output) and `diff_tables` (`https://doc-redline.apikeg.com/mcp`).
5. **Collision-Free Executive SVG Charts & KPI Cards** -> `render_chart` and `render_kpi_card` (`https://chart-viz.apikeg.com/mcp`).
