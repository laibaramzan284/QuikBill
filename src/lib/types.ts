export type Status = "paid" | "unpaid" | "pending" | "overdue" | "accepted" | "draft";
export type DocKind = "invoice" | "estimate";
export type SyncState = "synced" | "pending";

export interface LineItem {
  id: string;
  description: string;
  qty: number;
  unit: string;
  unitPrice: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  createdAt: number;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  qty: number;
  unit: string;
  unitPrice: number;
}

export interface Totals {
  subtotal: number;
  discount: number;
  taxPercent: number;
  tax: number;
  grandTotal: number;
  amountPaid: number;
  balance: number;
}

export interface DocumentRecord {
  id: string;
  kind: DocKind;
  number: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress: string;
  issueDate: string;
  dueDate: string;
  items: LineItem[];
  discount: number;
  taxPercent: number;
  amountPaid: number;
  status: Status;
  syncState: SyncState;
  paymentTerms?: string;
  notes?: string;
  createdAt: number;
  updatedAt: number;
  convertedToInvoiceId?: string;
}

export interface BusinessSettings {
  businessName: string;
  logoDataUrl?: string;
  phone: string;
  email: string;
  address: string;
  currency: string;
  taxPercent: number;
  invoicePrefix: string;
  estimatePrefix: string;
  nextInvoiceNumber: number;
  nextEstimateNumber: number;
}
