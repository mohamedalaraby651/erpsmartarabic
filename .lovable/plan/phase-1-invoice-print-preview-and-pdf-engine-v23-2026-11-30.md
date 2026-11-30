# Phase 1: Invoice print, preview and PDF engine (v23)

## Goal
The on-screen preview, browser print and PDF download of every sales invoice match invoice-mid-v23 exactly. Additive only: no database migration, no change to routes, data, sign-in, access rules or existing invoice flows beyond swapping the visual template inside the existing invoice print dialog.

## What exists (read this turn)
- `src/components/print/InvoicePrintView.tsx` (179 lines): the dialog opened from the invoices list, invoice details and customer profile pages.
- `src/lib/pdf/printInvoiceHtmlPdf.ts`: preflight, then `composeRenderPayload(renderInvoiceHtml(...), INVOICE_HTML_CSS)`, then `htmlPdfEngine.render(...)` with the embedded Arabic font, then download.
- `src/lib/printDocument.ts`: `printHtmlDocument()` for browser printing.
- Font registry in `src/lib/pdf/fonts` (Cairo available).

## Acceptance rule (fidelity)
The preview, the print output and the PDF are all produced from **one HTML+CSS string** and must match invoice-mid-v23: same layout, proportions, spacing, Cairo font, red `#dc2626` (or company `primary_color`) roles, zebra rows, texts, element order, the bottom block pinned to the page bottom with the red "المتبقي" bar, and three signature lines. Nothing added, nothing dropped.

## Layout spec (from v23, A4 portrait 210 × 297 mm, RTL)
1. Header: on the right, the logo, then the company name (large, bold, red), the activity line (dark, regular) and a light-gray rounded pill "العنوان: … ▪ الهاتف: …" with red bold labels. On the left, a rounded card with a red strip "فاتورة مبيعات", a large bold number, and a gray footer "التاريخ: dd/mm/yyyy" with a red label. Below them, a full-width red rule, 3px thick.
2. Two equal light-gray info cards with a thick red edge on the right. The right card has the red title "بيانات العميل", then the bold name and the phone on one line, the phone on the far left. The left card has the title "بيانات الدفع", then "طريقة الدفع: **أجل**" on the right and "الاستحقاق: **date**" on the left, on one line.
3. Items table: a solid red header with white bold text: # | الصنف (wide, aligned right) | الوحدة | الكمية | السعر | الإجمالي (bold). Rows alternate white and `#f3f4f6`, with no borders, tall rows and centred numeric cells using tabular figures. An empty unit shows "قطعة".
4. A flexible spacer, so the bottom block sits at the page bottom.
5. Bottom block: on the left (about 1/3 of the width), the totals card: الإجمالي, الخصم, **إجمالي الفاتورة**, المدفوع, each with a thin divider, then a full-width red rounded bar "المتبقي" with a large white amount. On the right (about 2/3), the notes card with the red titles "ملاحظات" and "شروط الدفع" and smaller text. No tax lines.
6. Signatures: three equal columns, each with a line above its label. From right to left: توقيع البائع, ختم الشركة, توقيع المستلم.
7. Footer: a thin rule. On the right, "{company} - {city} | {phone}" in small gray text. On the left, "صفحة X من Y".

## Files
Create:
- `src/lib/pdf/invoiceV23/settings.ts`: the `InvoicePrintSettings` type (the Phase 2 shape), `DEFAULT_INVOICE_PRINT_SETTINGS`, `resolveSettings(companySettings)` (reads `company_settings` and falls back safely; it ignores the not-yet-existing JSON column), `resolveUnit(u)` that returns "قطعة", and the fixed list of six columns.
- `src/lib/pdf/invoiceV23/model.ts`: maps the existing invoice, items, customer and company data to a plain `InvoiceV23Data`. The totals come from the stored invoice values, with no recalculation except rounding to two decimals.
- `src/lib/pdf/invoiceV23/paginate.ts`: a pure function `paginateRows(rowHeights[], budgets)` that returns pages. Page 1 budget = page − header − info cards − table header. Middle pages get a mini-header and the table header. The last page must also fit the bottom block, or the last rows move to a new page.
- `src/lib/pdf/invoiceV23/renderHtml.ts`: `renderInvoiceV23Html(data, settings, pages)` returns an HTML string of explicit `.sheet` A4 containers (one per page, each with its own table header and its "صفحة X من Y" footer), with escaped text.
- `src/lib/pdf/invoiceV23/styles.ts`: `INVOICE_V23_CSS` in mm units, with `@page { size: A4 portrait; margin: 0 }`, exact color printing, Cairo, tabular numbers and `break-after: page` per sheet.
- `src/lib/pdf/invoiceV23/measure.ts`: renders the rows off-screen inside a hidden iframe at the real A4 width with Cairo loaded (`document.fonts.ready`), reads each row's actual height, then calls `paginateRows`.
- `src/lib/pdf/invoiceV23/buildDocument.ts`: one entry point, `buildInvoiceV23Document(data, settings)` that returns `{ html, css }`, used by the preview, print and PDF.
- `src/components/print/invoiceV23/InvoiceV23Preview.tsx`: renders the same document in a sandboxed iframe `srcdoc`, scaled to fit the container width (ResizeObserver; mobile, tablet, 1280, 1440 and desktop), pages stacked with a gap, with no reflow of the A4 content itself.
- Tests: `paginate.test.ts` (1 row, 12 rows, 25 rows, 60 rows, a last page too full for the bottom block), `settings.test.ts` (unit fallback, defaults when settings are missing), `renderHtml.test.ts` (column order, no tax or discount columns, labels present, the header repeated on each page).

Change (minimal):
- `src/components/print/InvoicePrintView.tsx`: swap the body for `InvoiceV23Preview` and wire the Print and Download PDF buttons to the new document. Same props, same call sites, same dialog.
- `src/lib/pdf/printInvoiceHtmlPdf.ts`: add an optional path `printInvoiceV23Pdf(document)` that passes the v23 `{html, css}` to the existing `htmlPdfEngine.render` with Cairo embedded, keeping the current function untouched for its other callers.
- Print: call the existing `printHtmlDocument()` with the same `{html, css}`.

No change to: the database, `company_settings` schema, routes, other print views (quotations, orders, purchase orders, statements), the customer page, or access rules.

## Steps
1. Settings and model, with tests.
2. Pure pagination, with tests.
3. HTML/CSS renderer, tuned against the v23 image at 1:1 (A4 = 794 × 1123 px at 96 dpi).
4. Measurement in a hidden iframe and the single `buildInvoiceV23Document`.
5. Preview component and dialog wiring.
6. PDF path through the existing engine, and print through `printHtmlDocument`.
7. Verification (below), then fix any drift.

## Fidelity checklist (against invoice-mid-v23)
Check each item in the preview at 1280 and 390 px, in a screenshot of the print output (Playwright `page.pdf` on the print HTML) and in the downloaded PDF rasterised to an image:
1. Logo, name, activity and pill on the right, number card on the left, with matching visual weight; the red rule below.
2. Two info cards, red right edge, each on one line.
3. Red table header, white text, column order # → الإجمالي from right to left, الصنف wide and aligned right.
4. Zebra rows, no borders, tabular centred numbers, "قطعة" fallback shown.
5. Bottom block at the page bottom: totals left (1/3), notes right (2/3), and "المتبقي" as a red bar with a large white amount.
6. Exactly 5 total lines, no tax.
7. Signatures in RTL order: البائع, الختم, المستلم.
8. Footer: company line on the right, "صفحة X من Y" on the left.
9. 25 and 60 items: the table header repeats, a mini-header appears on later pages, totals and signatures only on the last page, no row split across pages.
10. Side-by-side overlay of the 12-item render on v23 (same scale): no visible shift in positions or proportions.

## Risks
- Print and PDF differ: the browser print engine and the HTML-to-PDF engine handle page breaks differently. Mitigation: explicit pre-split `.sheet` pages (no automatic flow breaking), fixed mm sizes, and one shared string.
- Font timing: rows measured before Cairo loads give wrong page breaks. Mitigation: wait for `document.fonts.ready` inside the measuring iframe, and embed Cairo in the PDF.
- Colors dropped when printing: use `print-color-adjust: exact`; browser "background graphics" settings can still override this on some printers.
- Logo loading from storage in the PDF: inline the logo as a data URL before rendering, with a safe fallback when it fails.
- Very long item names: wrap within the الصنف cell; the measured height handles it.
- The existing PDF engine may rasterise. If its output differs from the print screenshot, we keep explicit sheets and tune the CSS only. No new library is added.

## Build estimate
One Build: about 6–8 credits, including tests and the visual check. Phase 2 (the settings screen, v8 and v7 sections, and the additive JSON settings column) stays separate.
