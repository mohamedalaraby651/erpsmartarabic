import { LAYOUT } from './paginate';

/** v23 sheet CSS. Fixed px heights mirror LAYOUT so pagination stays exact. */
export function invoiceV23Css(primary: string): string {
  const L = LAYOUT;
  return `
@page { size: A4 portrait; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
html, body { background: #e5e7eb; }
body { font-family: 'Cairo', 'Segoe UI', Tahoma, sans-serif; color: #111827; direction: rtl; }
.inv-sheets { display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 0; }
.sheet { width: ${L.pageW}px; height: ${L.pageH}px; background: #fff; overflow: hidden;
  padding: ${L.padTop}px ${L.padX}px ${L.padBottom}px; display: flex; flex-direction: column; position: relative; }
.num { font-variant-numeric: tabular-nums; }
.r { color: ${primary}; }

.hdr { height: 108px; display: flex; justify-content: space-between; align-items: flex-start; }
.brand { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; max-width: 470px; }
.brand-top { display: flex; align-items: center; gap: 10px; }
.brand-text { display: flex; flex-direction: column; align-items: flex-start; }
.logo { width: 52px; height: 72px; object-fit: contain; }
.cname { font-size: 29px; font-weight: 800; line-height: 1.15; color: ${primary}; white-space: nowrap; }
.activity { font-size: 18px; font-weight: 400; line-height: 1.2; color: #1f2937; white-space: nowrap; }
.pill { height: 23px; border: 1px solid #e5e7eb; background: #f3f4f6; border-radius: 4px; padding: 0 18px;
  display: flex; align-items: center; gap: 6px; font-size: 9.5px; color: #111827; white-space: nowrap; min-width: 322px; justify-content: center; }
.pill b { color: ${primary}; font-weight: 700; }
.pill .dot { width: 3px; height: 3px; background: #111827; display: inline-block; margin: 0 2px; }
.ncard { width: 149px; border: 1px solid #e5e7eb; border-radius: 6px; overflow: hidden; box-shadow: 0 1px 2px rgba(0,0,0,.06); }
.ncard .strip { height: 27px; background: ${primary}; color: #fff; font-size: 11px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
.ncard .no { height: 46px; display: flex; align-items: center; justify-content: center; font-size: 25px; font-weight: 800; color: #111827; padding: 0 6px; white-space: nowrap; }
.ncard .no.long { font-size: 15px; }
.ncard .dt { height: 24px; border-top: 1px solid #e5e7eb; background: #f9fafb; display: flex; align-items: center; justify-content: center; font-size: 9.5px; gap: 3px; }
.ncard .dt b { color: ${primary}; font-weight: 700; }
.rule { height: 3px; background: ${primary}; margin-top: 8px; }

.info { height: 64px; margin-top: 14px; display: flex; gap: 15px; }
.icard { flex: 1; background: #f3f4f6; border-radius: 4px; border-right: 4px solid ${primary}; padding: 9px 14px 0 12px; }
.icard h4 { font-size: 11px; font-weight: 700; color: ${primary}; line-height: 1.4; }
.icard .line { margin-top: 9px; display: flex; justify-content: space-between; font-size: 11px; line-height: 1.4; white-space: nowrap; }
.icard .line b { font-weight: 700; }
.icard .lbl { color: #374151; }

table.items { width: 100%; border-collapse: collapse; margin-top: 15px; table-layout: fixed; }
.cont table.items { margin-top: 0; }
table.items th { height: ${L.tableHead}px; background: ${primary}; color: #fff; font-size: 11px; font-weight: 700; text-align: center; padding: 0 6px; }
table.items td { height: ${L.rowH}px; font-size: 11px; text-align: center; padding: 4px 6px; line-height: 1.35; vertical-align: middle; }
table.items tr:nth-child(even) td { background: #f0f0f0; }
table.items .c-item { text-align: right; padding-right: 0; word-break: break-word; }
table.items th.c-item { padding-right: 0; }
table.items .c-index { width: 36px; }
table.items .c-unit { width: 78px; }
table.items .c-quantity { width: 80px; }
table.items .c-price { width: 90px; }
table.items .c-total { width: 92px; font-weight: 700; }
table.items th.c-total { font-weight: 700; }

.mini { height: 44px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid ${primary}; font-size: 11px; }
.mini .mname { font-size: 15px; font-weight: 800; color: ${primary}; }
.mini b { color: ${primary}; }

.spacer { flex: 1; }
.bottom { height: 150px; display: flex; gap: 11px; flex-shrink: 0; }
.notes { flex: 1; border: 1px solid #e5e7eb; border-radius: 6px; padding: 14px 13px; display: flex; flex-direction: column; justify-content: space-between; }
.notes h5 { font-size: 11px; font-weight: 700; color: ${primary}; margin-bottom: 6px; }
.notes p { font-size: 10px; line-height: 1.5; color: #1f2937; white-space: pre-wrap; }
.totals { width: 250px; border: 1px solid #e5e7eb; border-radius: 6px; padding: 0 12px 8px; display: flex; flex-direction: column; justify-content: flex-end; }
.trow { height: 27.5px; display: flex; justify-content: space-between; align-items: center; font-size: 10px; border-bottom: 1px solid #e5e7eb; padding: 0 6px; }
.trow.bold { font-weight: 700; font-size: 10.5px; }
.remain { margin-top: 3px; height: 32px; background: ${primary}; color: #fff; border-radius: 4px; display: flex; justify-content: space-between; align-items: center; padding: 0 12px; font-size: 15px; font-weight: 800; }
.sigs { height: 44px; margin-top: 14px; display: flex; gap: 20px; flex-shrink: 0; }
.sig { flex: 1; border-top: 1px solid #9ca3af; text-align: center; font-size: 10px; padding-top: 9px; color: #1f2937; }
.foot { height: ${L.footer}px; margin-top: auto; flex-shrink: 0; border-top: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: flex-end; font-size: 8.5px; color: #6b7280; padding-bottom: 2px; }
.sheet.last .foot { margin-top: 0; }

@media print {
  html, body { background: #fff; }
  .inv-sheets { gap: 0; }
  .sheet { break-after: page; page-break-after: always; }
  .sheet:last-child { break-after: auto; page-break-after: auto; }
}
`;
}
