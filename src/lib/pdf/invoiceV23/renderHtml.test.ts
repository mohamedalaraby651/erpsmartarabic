import { describe, expect, it } from 'vitest';
import { renderInvoiceV23Html } from './renderHtml';
import { resolveSettings } from './settings';
import { toInvoiceV23Data } from './model';

const invoice = (extra: Record<string, unknown> = {}) =>
  toInvoiceV23Data(
    { invoice_number: 'INV-202611-120', created_at: '2026-11-29', due_date: '2026-12-29', payment_method: 'cash', subtotal: 100, total_amount: 100, paid_amount: 10, customers: { name: 'عميل', phone: '01000000000' }, ...extra },
    [],
    { company_name: 'شركة' },
  );
const render = (extra: Record<string, unknown> = {}, tweak: (s: ReturnType<typeof resolveSettings>) => void = () => {}) => {
  const s = resolveSettings(null);
  tweak(s);
  return renderInvoiceV23Html(invoice(extra), s, [[]]);
};

describe('invoice v23 sheet content', () => {
  it('prints the invoice own payment method on one line, without due date or customer phone', () => {
    const html = render();
    expect(html).toContain('طريقة الدفع:</span> <b>نقداً</b>');
    expect(html).not.toContain('الاستحقاق');
    expect(html).not.toContain('01000000000');
  });
  it('prefers the configured payment text when it has text', () => {
    expect(render({}, (s) => { s.texts.paymentMethod = 'حسب الاتفاق'; })).toContain('<b>حسب الاتفاق</b>');
    expect(render({ payment_method: 'installment' }, (s) => { s.texts.paymentMethod = '  '; })).toContain('<b>تقسيط</b>');
  });
  it('prints the activity from settings only when the header toggle is on', () => {
    expect(render()).toContain('لتوريد معدات الدواجن الحديثة');
    expect(render({}, (s) => { s.header.showActivity = false; })).not.toContain('class="activity"');
  });
  it('shows the tax row only for a positive tax with the section on', () => {
    expect(render()).not.toContain('الضريبة');
    const withTax = render({ tax_amount: 14 });
    expect(withTax.indexOf('الخصم')).toBeLessThan(withTax.indexOf('الضريبة'));
    expect(withTax.indexOf('الضريبة')).toBeLessThan(withTax.indexOf('إجمالي الفاتورة'));
    expect(render({ tax_amount: 14 }, (s) => { s.sections.taxRow = false; })).not.toContain('الضريبة');
  });
  it('prints the invoice note before the disclaimer, keeps line breaks and drops empty headings', () => {
    const own = render({ notes: 'ملاحظة خاصة' });
    expect(own).toContain('<p>ملاحظة خاصة</p><p>الأسعار قابلة');
    expect(own).not.toContain('شكرا لتعاملكم معنا');
    expect(render()).toContain('<p>شكرا لتعاملكم معنا</p>');
    expect(render({}, (s) => { s.texts.terms = 'سطر أول\nسطر ثان'; })).toContain('<p>سطر أول\nسطر ثان</p>');
    expect(render({}, (s) => { s.texts.terms = ''; })).not.toContain('شروط الدفع');
    expect(render({}, (s) => { s.texts.notes = ''; s.texts.notesDisclaimer = ''; })).not.toContain('<h5>ملاحظات</h5>');
  });
});
