import type { DocumentRecord, LineItem, Status, Totals } from "./types";

export function round(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calcTotals(
  items: LineItem[],
  discount: number,
  taxPercent: number,
  amountPaid: number,
): Totals {
  const subtotal = round(items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0));
  const safeDiscount = Math.min(Math.max(0, discount || 0), subtotal);
  const taxable = round(subtotal - safeDiscount);
  const tax = round(taxable * (Math.max(0, taxPercent || 0) / 100));
  const grandTotal = round(taxable + tax);
  const paid = Math.max(0, amountPaid || 0);
  return {
    subtotal,
    discount: safeDiscount,
    taxPercent,
    tax,
    grandTotal,
    amountPaid: round(paid),
    balance: round(Math.max(0, grandTotal - paid)),
  };
}

export function deriveStatus(totals: Totals, current: Status): Status {
  if (current === "draft" || current === "accepted") return current;
  if (totals.amountPaid >= totals.grandTotal && totals.grandTotal > 0) return "paid";
  if (totals.amountPaid > 0) return "pending";
  return "unpaid";
}

export function statusFromDoc(doc: DocumentRecord): Status {
  const totals = calcTotals(doc.items, doc.discount, doc.taxPercent, doc.amountPaid);
  return deriveStatus(totals, doc.status);
}

export function formatCurrency(value: number, currency = "PKR"): string {
  const num = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Math.abs(round(value || 0)));
  return `${currency} ${num}`;
}

export function formatDate(date: string): string {
  if (!date) return "—";
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function todayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function addDaysISO(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function uid(prefix = "id"): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function nextNumber(prefix: string, next: number): string {
  const year = new Date().getFullYear();
  return `${prefix}-${year}-${String(next).padStart(3, "0")}`;
}
