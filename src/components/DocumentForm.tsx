"use client";

import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { addDaysISO, calcTotals, nextNumber, todayISO, uid } from "@/lib/calc";
import type { BusinessSettings, Customer, DocumentRecord, DocKind, LineItem, Service, Status } from "@/lib/types";
import { useData } from "./DataProvider";
import { useToast } from "./Toast";

interface Props {
  kind: DocKind;
  documentId?: string;
}

function emptyItem(service?: Service): LineItem {
  return {
    id: uid("item"),
    description: service?.description || "",
    qty: service?.qty || 1,
    unit: service?.unit || "unit",
    unitPrice: service?.unitPrice || 0,
  };
}

export function DocumentForm({ kind, documentId }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const { ready, documents, customers, services, settings, saveDocument, saveCustomer } = useData();
  const existing = documentId ? documents.find((doc) => doc.id === documentId) : undefined;
  const isEstimate = kind === "estimate";
  const backHref = isEstimate ? "/estimates" : "/invoices";
  const label = isEstimate ? "Estimate" : "Invoice";

  const [number, setNumber] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [items, setItems] = useState<LineItem[]>([emptyItem()]);
  const [discount, setDiscount] = useState(0);
  const [taxPercent, setTaxPercent] = useState(settings.taxPercent);
  const [amountPaid, setAmountPaid] = useState(0);
  const [issueDate, setIssueDate] = useState(todayISO());
  const [dueDate, setDueDate] = useState(addDaysISO(7));
  const [paymentTerms, setPaymentTerms] = useState("Due within 7 days via Cash or JazzCash");
  const [notes, setNotes] = useState("30-day workmanship warranty included.");
  const [status, setStatus] = useState<Status>(isEstimate ? "draft" : "unpaid");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState("");

  useEffect(() => {
    if (!ready) return;
    if (existing) {
      setNumber(existing.number);
      setCustomerId(existing.customerId || "");
      setCustomerName(existing.customerName);
      setCustomerPhone(existing.customerPhone);
      setCustomerEmail(existing.customerEmail || "");
      setCustomerAddress(existing.customerAddress);
      setItems(existing.items.length ? existing.items : [emptyItem()]);
      setDiscount(existing.discount);
      setTaxPercent(existing.taxPercent);
      setAmountPaid(existing.amountPaid);
      setIssueDate(existing.issueDate);
      setDueDate(existing.dueDate);
      setPaymentTerms(existing.paymentTerms || "");
      setNotes(existing.notes || "");
      setStatus(existing.status);
    } else {
      const prefix = isEstimate ? settings.estimatePrefix : settings.invoicePrefix;
      const next = isEstimate ? settings.nextEstimateNumber : settings.nextInvoiceNumber;
      setNumber(nextNumber(prefix, next));
      setTaxPercent(settings.taxPercent);
    }
  }, [ready, existing, isEstimate, settings]);

  const totals = useMemo(() => calcTotals(items, discount, taxPercent, amountPaid), [items, discount, taxPercent, amountPaid]);

  const updateItem = (id: string, patch: Partial<LineItem>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const selectCustomer = (id: string) => {
    setCustomerId(id);
    const found = customers.find((customer) => customer.id === id);
    if (found) {
      setCustomerName(found.name);
      setCustomerPhone(found.phone);
      setCustomerEmail(found.email || "");
      setCustomerAddress(found.address);
    }
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!number.trim()) next.number = `${label} number is required.`;
    if (!customerName.trim()) next.customerName = "Customer name is required.";
    if (!customerPhone.trim()) next.customerPhone = "Phone number is required.";
    if (!customerAddress.trim()) next.customerAddress = "Customer address is required.";
    if (!issueDate || !dueDate) next.dates = "Both dates are required.";
    if (dueDate && issueDate && dueDate < issueDate) next.dates = "Due date cannot be before the issue date.";
    if (items.some((item) => !item.description.trim())) next.items = "Every line item needs a description.";
    if (items.some((item) => item.qty <= 0 || item.unitPrice < 0)) next.items = "Quantity must be positive and prices cannot be negative.";
    if (discount < 0 || discount > totals.subtotal) next.discount = "Discount must be between 0 and the subtotal.";
    if (amountPaid < 0 || amountPaid > totals.grandTotal) next.amountPaid = "Amount paid cannot exceed the grand total.";
    setErrors(next);
    if (Object.keys(next).length) toast("Please fix the highlighted fields.", "error");
    return Object.keys(next).length === 0;
  };

  const persist = async (targetStatus: Status, goToPreview = false) => {
    if (!validate()) return;
    setSaving(true);
    try {
      const now = Date.now();
      let resolvedCustomerId = customerId;
      if (!resolvedCustomerId && customerName.trim()) {
        const customer: Customer = {
          id: uid("cust"),
          name: customerName.trim(),
          phone: customerPhone.trim(),
          email: customerEmail.trim() || undefined,
          address: customerAddress.trim(),
          createdAt: now,
        };
        await saveCustomer(customer);
        resolvedCustomerId = customer.id;
      }
      const doc: DocumentRecord = {
        id: existing?.id || uid("doc"),
        kind,
        number: number.trim(),
        customerId: resolvedCustomerId,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim() || undefined,
        customerAddress: customerAddress.trim(),
        issueDate,
        dueDate,
        items,
        discount,
        taxPercent,
        amountPaid,
        status: targetStatus,
        syncState: "pending",
        paymentTerms: paymentTerms.trim(),
        notes: notes.trim(),
        createdAt: existing?.createdAt || now,
        updatedAt: now,
        convertedToInvoiceId: existing?.convertedToInvoiceId,
      };
      await saveDocument(doc);
      toast(`${label} ${doc.number} saved on this device.`);
      if (goToPreview) router.push(`/documents/${doc.id}`);
      else if (!existing) router.push(backHref);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Unable to save the document.", "error");
    } finally {
      setSaving(false);
    }
  };

  const addService = (service: Service) => {
    setItems((prev) => [...prev, emptyItem(service)]);
    toast(`${service.name} added.`);
  };

  const addCustomerFromQuickForm = async () => {
    if (!newCustomerName.trim()) {
      toast("Enter a customer name first.", "error");
      return;
    }
    const customer: Customer = {
      id: uid("cust"),
      name: newCustomerName.trim(),
      phone: customerPhone.trim() || "-",
      email: customerEmail.trim() || undefined,
      address: customerAddress.trim() || "-",
      createdAt: Date.now(),
    };
    await saveCustomer(customer);
    selectCustomer(customer.id);
    setNewCustomerName("");
    toast("Customer saved on this device.");
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      <header className="sticky top-[68px] z-20 -mx-gutter-lg flex items-center justify-between gap-gutter-md border-b border-outline-variant/60 bg-surface-container-lowest px-gutter-lg py-gutter-md lg:-mx-gutter-xl lg:px-gutter-xl">
        <div className="flex min-w-0 items-center gap-gutter-md">
          <Link href={backHref} aria-label={`Back to ${label.toLowerCase()}s`} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low">
            <ArrowLeft size={20} />
          </Link>
          <div className="min-w-0">
            <h1 className="truncate font-headline text-headline-sm text-on-surface">{existing ? `Edit ${label.toLowerCase()}` : `Create ${label.toLowerCase()}`}</h1>
            <p className="truncate font-mono text-body-sm tabular-nums text-on-surface-variant">{number}</p>
          </div>
        </div>
        <span className="badge shrink-0 bg-warning-container text-on-warning-container"><span className="h-2 w-2 rounded-full bg-warning" />Saved on device</span>
      </header>

      <section className="card flex flex-col gap-gutter-lg p-gutter-lg">
        <div className="flex items-center gap-gutter-sm">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary font-label text-label-md text-on-primary">1</span>
          <h2 className="section-title">Customer information</h2>
        </div>
        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
          <label className="sm:col-span-2">
            <span className="field-label">Select existing customer</span>
            <select className="field" value={customerId} onChange={(e) => selectCustomer(e.target.value)}>
              <option value="">New customer</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>{customer.name} ({customer.phone})</option>
              ))}
            </select>
          </label>
          <label><span className="field-label">Customer name *</span><input className="field" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="e.g. Bilal Ahmed" />{errors.customerName && <span className="mt-1 block font-body text-body-sm text-error">{errors.customerName}</span>}</label>
          <label><span className="field-label">Phone number *</span><input className="field" type="tel" inputMode="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="+92 300 0000000" />{errors.customerPhone && <span className="mt-1 block font-body text-body-sm text-error">{errors.customerPhone}</span>}</label>
          <label><span className="field-label">Email (optional)</span><input className="field" type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} placeholder="name@example.com" /></label>
          <label><span className="field-label">Address *</span><input className="field" value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} placeholder="Street, city" />{errors.customerAddress && <span className="mt-1 block font-body text-body-sm text-error">{errors.customerAddress}</span>}</label>
          <div className="flex items-end gap-gutter-sm sm:col-span-2">
            <label className="flex-1"><span className="field-label">Quick-save a new customer</span><input className="field" value={newCustomerName} onChange={(e) => setNewCustomerName(e.target.value)} placeholder="Customer name" /></label>
            <button type="button" className="btn-soft" onClick={addCustomerFromQuickForm}>Save contact</button>
          </div>
        </div>
      </section>

      <section className="card flex flex-col gap-gutter-lg p-gutter-lg">
        <div className="flex items-center gap-gutter-sm">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary font-label text-label-md text-on-primary">2</span>
          <h2 className="section-title">Services &amp; items</h2>
        </div>
        <div className="flex flex-col gap-gutter-sm">
          <span className="font-label text-label-md text-on-surface-variant">Tap to add a saved service</span>
          <div className="flex flex-wrap gap-gutter-sm">
            {services.map((service) => (
              <button key={service.id} type="button" onClick={() => addService(service)} className="inline-flex min-h-10 items-center gap-gutter-xs rounded-full border border-outline-variant/60 bg-surface-container-low px-gutter-md py-gutter-xs font-label text-label-md text-primary hover:bg-surface-container">
                <Plus size={16} /> {service.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-gutter-md">
          {items.map((item, index) => (
            <div key={item.id} className="flex flex-col gap-gutter-md rounded-md border border-outline-variant/60 bg-surface p-gutter-md">
              <div className="flex items-end justify-between gap-gutter-sm">
                <label className="flex-1">
                  <span className="field-label">Description {index + 1}</span>
                  <input className="field" value={item.description} onChange={(e) => updateItem(item.id, { description: e.target.value })} placeholder="Service description" />
                </label>
                <button type="button" aria-label="Remove item" disabled={items.length === 1} onClick={() => setItems((prev) => prev.filter((entry) => entry.id !== item.id))} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm text-error hover:bg-error-container/60 disabled:opacity-30">
                  <Trash2 size={20} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-gutter-sm sm:grid-cols-4">
                <label><span className="field-label">Qty</span><input className="field" type="number" min="1" step="1" value={item.qty} onChange={(e) => updateItem(item.id, { qty: Number(e.target.value) })} /></label>
                <label><span className="field-label">Unit</span><input className="field" value={item.unit} onChange={(e) => updateItem(item.id, { unit: e.target.value })} /></label>
                <label><span className="field-label">Unit price</span><input className="field" type="number" min="0" step="0.01" value={item.unitPrice} onChange={(e) => updateItem(item.id, { unitPrice: Number(e.target.value) })} /></label>
                <div className="flex flex-col justify-end"><span className="field-label">Line total</span><div className="font-mono text-mono-md tabular-nums text-on-surface">{totals.subtotal > 0 ? `${settings.currency} ${(item.qty * item.unitPrice).toLocaleString("en-US")}` : "—"}</div></div>
              </div>
            </div>
          ))}
          {errors.items && <p className="font-body text-body-sm text-error">{errors.items}</p>}
        </div>
        <button type="button" onClick={() => setItems((prev) => [...prev, emptyItem()])} className="btn-soft"><Plus size={20} /> Add another item</button>
      </section>

      <section className="card flex flex-col gap-gutter-lg p-gutter-lg">
        <div className="flex items-center gap-gutter-sm">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary font-label text-label-md text-on-primary">3</span>
          <h2 className="section-title">Calculation &amp; dates</h2>
        </div>
        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
          <label><span className="field-label">{label} number *</span><input className="field font-mono" value={number} onChange={(e) => setNumber(e.target.value)} /></label>
          <label><span className="field-label">Status</span><select className="field" value={status} onChange={(e) => setStatus(e.target.value as Status)}>{isEstimate ? <><option value="draft">Draft</option><option value="accepted">Accepted</option></> : <><option value="unpaid">Unpaid</option><option value="pending">Partially paid</option><option value="paid">Paid</option><option value="overdue">Overdue</option></>}</select></label>
          <label><span className="field-label">Issue date *</span><input className="field" type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} /></label>
          <label><span className="field-label">Due date *</span><input className="field" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></label>
          <label><span className="field-label">Discount ({settings.currency})</span><input className="field" type="number" min="0" step="0.01" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} />{errors.discount && <span className="mt-1 block font-body text-body-sm text-error">{errors.discount}</span>}</label>
          <label><span className="field-label">Tax (%)</span><input className="field" type="number" min="0" max="100" step="0.01" value={taxPercent} onChange={(e) => setTaxPercent(Number(e.target.value))} /></label>
          {!isEstimate && <label><span className="field-label">Amount paid ({settings.currency})</span><input className="field" type="number" min="0" step="0.01" value={amountPaid} onChange={(e) => setAmountPaid(Number(e.target.value))} />{errors.amountPaid && <span className="mt-1 block font-body text-body-sm text-error">{errors.amountPaid}</span>}</label>}
        </div>
        {errors.number && <p className="font-body text-body-sm text-error">{errors.number}</p>}
        {errors.dates && <p className="font-body text-body-sm text-error">{errors.dates}</p>}

        <div className="flex flex-col gap-gutter-sm rounded-md border border-outline-variant/50 bg-surface-container-low p-gutter-lg">
          <div className="flex items-center justify-between"><span className="font-body text-body-md text-on-surface-variant">Subtotal</span><span className="font-mono text-mono-md tabular-nums">{`${settings.currency} ${totals.subtotal.toLocaleString("en-US")}`}</span></div>
          <div className="flex items-center justify-between"><span className="font-body text-body-md text-on-surface-variant">Discount</span><span className="font-mono text-mono-md tabular-nums text-success">- {`${settings.currency} ${totals.discount.toLocaleString("en-US")}`}</span></div>
          <div className="flex items-center justify-between"><span className="font-body text-body-md text-on-surface-variant">Tax</span><span className="font-mono text-mono-md tabular-nums">{`${settings.currency} ${totals.tax.toLocaleString("en-US")}`}</span></div>
          <div className="mt-gutter-xs flex items-center justify-between border-t border-outline-variant/60 pt-gutter-sm"><span className="font-headline text-headline-sm text-on-surface">Grand total</span><span className="font-headline text-headline-md tabular-nums text-primary">{`${settings.currency} ${totals.grandTotal.toLocaleString("en-US")}`}</span></div>
          {!isEstimate && <><div className="flex items-center justify-between"><span className="font-body text-body-md text-on-surface-variant">Amount paid</span><span className="font-mono text-mono-md tabular-nums">{`${settings.currency} ${totals.amountPaid.toLocaleString("en-US")}`}</span></div><div className="flex items-center justify-between"><span className="font-body text-body-md text-on-surface-variant">Remaining balance</span><span className="font-mono text-mono-md tabular-nums text-warning">{`${settings.currency} ${totals.balance.toLocaleString("en-US")}`}</span></div></>}
        </div>

        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
          <label><span className="field-label">Payment terms</span><input className="field" value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)} /></label>
          <label><span className="field-label">Additional notes</span><input className="field" value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
        </div>
      </section>

      <footer className="no-print sticky bottom-0 z-20 -mx-gutter-lg flex flex-col gap-gutter-sm border-t border-outline-variant/70 bg-surface-container-lowest px-gutter-lg py-gutter-md shadow-sm lg:-mx-gutter-xl lg:px-gutter-xl">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-md text-on-surface-variant">Grand total</span>
          <span className="font-headline text-headline-md tabular-nums text-primary">{`${settings.currency} ${totals.grandTotal.toLocaleString("en-US")}`}</span>
        </div>
        <div className="grid grid-cols-3 gap-gutter-sm">
          <button type="button" className="btn-secondary" disabled={saving} onClick={() => persist(isEstimate ? "draft" : "unpaid")}>Save draft</button>
          <button type="button" className="btn-secondary" disabled={saving} onClick={() => persist(status, true)}>Preview</button>
          <button type="button" className="btn-primary" disabled={saving} onClick={() => persist(status, true)}>{saving ? "Saving…" : `Save ${label.toLowerCase()}`}</button>
        </div>
      </footer>
    </div>
  );
}

export function BusinessSettingsHint({ settings }: { settings: BusinessSettings }) {
  return <span className="font-body text-body-sm text-on-surface-variant">Currency: {settings.currency}</span>;
}
