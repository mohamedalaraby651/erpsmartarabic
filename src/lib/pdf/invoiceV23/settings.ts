/**
 * Invoice v23 print settings. Phase 1 has no stored settings column, so
 * everything resolves to approved defaults; Phase 2 will persist this shape.
 */
export type InvoiceColumnId = 'index' | 'item' | 'unit' | 'quantity' | 'price' | 'total';

export interface InvoiceColumn {
  id: InvoiceColumnId;
  title: string;
  visible: boolean;
  locked?: boolean;
}

export interface InvoicePrintSettings {
  primaryColor: string;
  header: { showLogo: boolean; showActivity: boolean; showAddress: boolean; showPhone: boolean };
  sections: {
    customer: boolean;
    payment: boolean;
    discountRow: boolean;
    taxRow: boolean;
    paidRow: boolean;
    notes: boolean;
    signatures: boolean;
    footer: boolean;
  };
  columns: InvoiceColumn[];
  /** Plain editable texts; line breaks are kept as written. */
  texts: {
    activity: string;
    paymentMethod: string;
    notes: string;
    notesDisclaimer: string;
    terms: string;
    sellerSignature: string;
    stamp: string;
    receiverSignature: string;
  };
}

export const DEFAULT_UNIT = 'قطعة';
export const DEFAULT_PRIMARY = '#dc2626';

export const DEFAULT_COLUMNS: InvoiceColumn[] = [
  { id: 'index', title: '#', visible: true },
  { id: 'item', title: 'الصنف', visible: true, locked: true },
  { id: 'unit', title: 'الوحدة', visible: true },
  { id: 'quantity', title: 'الكمية', visible: true },
  { id: 'price', title: 'السعر', visible: true },
  { id: 'total', title: 'الإجمالي', visible: true },
];

export const DEFAULT_INVOICE_PRINT_SETTINGS: InvoicePrintSettings = {
  primaryColor: DEFAULT_PRIMARY,
  header: { showLogo: true, showActivity: true, showAddress: true, showPhone: true },
  sections: {
    customer: true,
    payment: true,
    discountRow: true,
    taxRow: true,
    paidRow: true,
    notes: true,
    signatures: true,
    footer: true,
  },
  columns: DEFAULT_COLUMNS,
  texts: {
    activity: 'لتوريد معدات الدواجن الحديثة',
    paymentMethod: '',
    notes: 'شكرا لتعاملكم معنا',
    notesDisclaimer: 'الأسعار قابلة للزيادة والنقص حسب المواصفات الفنية المطلوبة، وذلك على أفضل الخامات.',
    terms: 'السداد خلال 30 يوماً من تاريخ الفاتورة',
    sellerSignature: 'توقيع البائع',
    stamp: 'ختم الشركة',
    receiverSignature: 'توقيع المستلم',
  },
};

const COLOR_RE = /^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/;

export function resolveUnit(unit?: string | null): string {
  const u = (unit ?? '').trim();
  return u || DEFAULT_UNIT;
}

/** Resolve settings from a company_settings row, always falling back safely. */
export function resolveSettings(
  company?: { primary_color?: string | null } | null,
): InvoicePrintSettings {
  const color = (company?.primary_color ?? '').trim();
  return {
    ...DEFAULT_INVOICE_PRINT_SETTINGS,
    header: { ...DEFAULT_INVOICE_PRINT_SETTINGS.header },
    sections: { ...DEFAULT_INVOICE_PRINT_SETTINGS.sections },
    texts: { ...DEFAULT_INVOICE_PRINT_SETTINGS.texts },
    columns: DEFAULT_COLUMNS.map((c) => ({ ...c })),
    primaryColor: COLOR_RE.test(color) ? color : DEFAULT_PRIMARY,
  };
}

/** Visible columns in order; the item column is always shown. */
export function visibleColumns(columns: InvoiceColumn[]): InvoiceColumn[] {
  return columns.filter((c) => c.visible || c.id === 'item');
}
