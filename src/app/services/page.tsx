"use client";

import { Pencil, Plus, Trash2, Wrench } from "lucide-react";
import { useState } from "react";
import { useData } from "@/components/DataProvider";
import { useToast } from "@/components/Toast";
import { uid } from "@/lib/calc";
import type { Service } from "@/lib/types";

export default function ServicesPage() {
  const { ready, services, settings, saveService, deleteService } = useData();
  const { toast } = useToast();
  const [editing, setEditing] = useState<Service | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [qty, setQty] = useState(1);
  const [unit, setUnit] = useState("unit");
  const [unitPrice, setUnitPrice] = useState(0);
  const [error, setError] = useState("");

  const reset = () => {
    setEditing(null); setName(""); setDescription(""); setQty(1); setUnit("unit"); setUnitPrice(0); setError("");
  };

  const startEdit = (service: Service) => {
    setEditing(service); setName(service.name); setDescription(service.description); setQty(service.qty); setUnit(service.unit); setUnitPrice(service.unitPrice); setError("");
  };

  const submit = async () => {
    if (!name.trim() || qty <= 0 || unitPrice < 0) {
      setError("Name is required, quantity must be positive and price cannot be negative.");
      return;
    }
    try {
      await saveService({ id: editing?.id || uid("svc"), name: name.trim(), description: description.trim() || name.trim(), qty, unit: unit.trim() || "unit", unitPrice });
      toast(editing ? "Service updated." : "Service saved on this device.");
      reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save service.");
    }
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div><h1 className="font-headline text-headline-lg text-on-surface">Services</h1><p className="font-body text-body-sm text-on-surface-variant">Reusable rates for faster invoices</p></div>
        <button type="button" onClick={reset} className="btn-primary"><Plus size={18} /> Add service</button>
      </header>

      <section className="card flex flex-col gap-gutter-lg p-gutter-lg">
        <h2 className="section-title">{editing ? "Edit service" : "New service"}</h2>
        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
          <label><span className="field-label">Service name *</span><input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Split AC Installation" /></label>
          <label><span className="field-label">Default description</span><input className="field" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description shown on invoices" /></label>
          <label><span className="field-label">Default qty</span><input className="field" type="number" min="1" value={qty} onChange={(e) => setQty(Number(e.target.value))} /></label>
          <label><span className="field-label">Unit</span><input className="field" value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="unit, job, point…" /></label>
          <label className="sm:col-span-2"><span className="field-label">Unit price ({settings.currency})</span><input className="field" type="number" min="0" step="0.01" value={unitPrice} onChange={(e) => setUnitPrice(Number(e.target.value))} /></label>
        </div>
        {error && <p className="font-body text-body-sm text-error">{error}</p>}
        <div className="flex gap-gutter-sm"><button type="button" onClick={submit} className="btn-primary">{editing ? "Update service" : "Save service"}</button>{editing && <button type="button" onClick={reset} className="btn-secondary">Cancel</button>}</div>
      </section>

      <section className="card divide-y divide-outline-variant/40">
        {ready && services.length === 0 && <p className="p-gutter-lg font-body text-body-md text-on-surface-variant">No services saved yet.</p>}
        {services.map((service) => (
          <div key={service.id} className="flex flex-col gap-gutter-sm p-gutter-lg sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-gutter-md">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-surface-container-low text-primary"><Wrench size={18} /></span>
              <div className="min-w-0"><p className="truncate font-title text-title-md text-on-surface">{service.name}</p><p className="truncate font-body text-body-sm text-on-surface-variant">{service.description}</p></div>
            </div>
            <div className="flex items-center justify-between gap-gutter-sm sm:justify-end">
              <span className="font-mono text-mono-md tabular-nums text-on-surface">{settings.currency} {service.unitPrice.toLocaleString("en-US")} / {service.unit}</span>
              <button type="button" onClick={() => startEdit(service)} aria-label={`Edit ${service.name}`} className="flex h-10 w-10 items-center justify-center rounded-md text-primary hover:bg-surface-container-low"><Pencil size={18} /></button>
              <button type="button" onClick={async () => { if (window.confirm(`Delete ${service.name}?`)) { await deleteService(service.id); toast("Service deleted."); } }} aria-label={`Delete ${service.name}`} className="flex h-10 w-10 items-center justify-center rounded-md text-error hover:bg-error-container/60"><Trash2 size={18} /></button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
