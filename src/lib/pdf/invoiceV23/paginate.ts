/**
 * Pure pagination for the v23 sheet. All numbers are CSS px at 96dpi and
 * must match the fixed heights in styles.ts.
 */
export const LAYOUT = {
  pageW: 794,
  pageH: 1123,
  padTop: 36,
  padBottom: 24,
  padX: 30,
  headerBlock: 212, // header + rule + info cards + gap before the table
  miniHeader: 56, // continuation mini-header + gap
  tableHead: 33,
  footer: 34,
  lastPageReserve: 220, // bottom block + signatures + gaps
  rowH: 34.5,
} as const;

const CONTENT = LAYOUT.pageH - LAYOUT.padTop - LAYOUT.padBottom;
export const FIRST_BUDGET = CONTENT - LAYOUT.headerBlock - LAYOUT.tableHead - LAYOUT.footer;
export const CONT_BUDGET = CONTENT - LAYOUT.miniHeader - LAYOUT.tableHead - LAYOUT.footer;

/** Returns row index arrays per page. Bottom block always fits on the last page. */
export function paginateRows(
  heights: number[],
  budgets = { first: FIRST_BUDGET, cont: CONT_BUDGET, reserve: LAYOUT.lastPageReserve },
): number[][] {
  const pages: number[][] = [[]];
  let used = 0;
  const budgetOf = (p: number) => (p === 0 ? budgets.first : budgets.cont);
  heights.forEach((h, i) => {
    const current = pages[pages.length - 1]!;
    if (current.length > 0 && used + h > budgetOf(pages.length - 1)) {
      pages.push([i]);
      used = h;
    } else {
      current.push(i);
      used += h;
    }
  });
  // Ensure the bottom block fits on the last page; otherwise move trailing rows.
  const lastIdx = pages.length - 1;
  const last = pages[lastIdx]!;
  const sum = (rows: number[]) => rows.reduce((s, r) => s + (heights[r] ?? 0), 0);
  if (sum(last) + budgets.reserve > budgetOf(lastIdx)) {
    const moved: number[] = [];
    while (last.length > 0 && sum(last) + budgets.reserve > budgetOf(lastIdx)) {
      moved.unshift(last.pop()!);
    }
    // Keep at least one row with the table on the original page.
    if (last.length === 0 && moved.length > 0) last.push(moved.shift()!);
    pages.push(moved);
  }
  return pages;
}
