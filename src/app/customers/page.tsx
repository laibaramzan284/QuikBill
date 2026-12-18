"use client";

import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useData } from "@/components/DataProvider";
import { useToast } from "@/components/Toast";
import { uid } from "@/lib/calc";
import type { Customer } from "@/lib/types";

export default function CustomersPage() {
  const { ready, customers, documents, saveCustomer } = useData();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Customer | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");

  const rows = useMemo(() => customers.filter((c) => [c.name, c.phone, c.address].some((v) => v.toLowerCase().includes(query.toLowerCase()))), [customers, query]);

  const startEdit = (customer: Customer) => {
    setEditing(customer);
    setName(customer.name);
    setPhone(customer.phone);
    setEmail(customer.email || "");
    setAddress(customer.address);
    setError("");
  };

  const reset = () => {
    setEditing(null);
    setName(""); setPhone(""); setEmail(""); setAddress(""); setError("");
  };

  const submit = async () => {
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setError("Name, phone and address are required.");
      return;
    }
    try {
      await saveCustomer({
        id: editing?.id || uid("cust"),
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        address: address.trim(),
        createdAt: editing?.createdAt || Date.now(),
      });
      toast(editing ? "Customer updated." : "Customer saved on this device.");
      reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save customer.");
    }
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div><h1 className="font-headline text-headline-lg text-on-surface">Customers</h1><p className="font-body text-body-sm text-on-surface-variant">Saved locally for offline invoicing</p></div>
        <button type="button" onClick={reset} className="btn-primary"><Plus size={18} /> Add customer</button>
      </header>

      <section className="card flex flex-col gap-gutter-lg p-gutter-lg">
        <h2 className="section-title">{editing ? "Edit customer" : "New customer"}</h2>
        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
          <label><span className="field-label">Customer name *</span><input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Bilal Ahmed" /></label>
          <label><span className="field-label">Phone number *</span><input className="field" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+92 300 0000000" /></label>
          <label><span className="field-label">Email</span><input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" /></label>
          <label><span className="field-label">Address *</span><input className="field" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, city" /></label>
        </div>
        {error && <p className="font-body text-body-sm text-error">{error}</p>}
        <div className="flex gap-gutter-sm"><button type="button" onClick={submit} className="btn-primary">{editing ? "Update customer" : "Save customer"}</button>{editing && <button type="button" onClick={reset} className="btn-secondary">Cancel</button>}</div>
      </section>

      <section className="card flex flex-col gap-gutter-md p-gutter-lg">
        <label className="relative block"><Search size={18} className="absolute left-gutter-md top-1/2 -translate-y-1/2 text-on-surface-variant" /><input className="field pl-10" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search customers…" aria-label="Search customers" /></label>
        <div className="divide-y divide-outline-variant/40">
          {ready && rows.length === 0 && <p className="py-gutter-lg font-body text-body-md text-on-surface-variant">No customers found.</p>}
          {rows.map((customer) => {
            const count = documents.filter((doc) => doc.customerId === customer.id).length;
            return (
              <div key={customer.id} className="flex flex-col gap-gutter-sm py-gutter-md sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate font-title text-title-md text-on-surface">{customer.name}</p>
                  <p className="font-body text-body-sm text-on-surface-variant">{customer.phone} · {customer.email || "No email"} · {count} documents</p>
                  <p className="truncate font-body text-body-sm text-on-surface-variant">{customer.address}</p>
                </div>
                <div className="flex shrink-0 gap-gutter-sm">
                  <button type="button" onClick={() => startEdit(customer)} aria-label={`Edit ${customer.name}`} className="flex h-10 w-10 items-center justify-center rounded-md text-primary hover:bg-surface-container-low"><Pencil size={18} /></button>
                  <button type="button" onClick={async () => { if (window.confirm(`Delete ${customer.name}? Existing documents will keep their customer details.`)) { const { remove } = await import("@/lib/db"); await remove("customers", customer.id); toast("Customer deleted."); window.location.reload(); } }} aria-label={`Delete ${customer.name}`} className="flex h-10 w-10 items-center justify-center rounded-md text-error hover:bg-error-container/60"><Trash2 size={18} /></button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
