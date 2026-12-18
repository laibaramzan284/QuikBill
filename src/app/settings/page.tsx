"use client";

import { RotateCcw, Save, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { useData } from "@/components/DataProvider";
import { useToast } from "@/components/Toast";
import type { BusinessSettings } from "@/lib/types";

const currencies = ["PKR", "USD", "EUR", "GBP", "AED", "SAR", "INR", "CAD", "AUD"];

export default function SettingsPage() {
  const { ready, settings, updateSettings, resetDemoData } = useData();
  const { toast } = useToast();
  const [form, setForm] = useState<BusinessSettings>(settings);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (ready) setForm(settings); }, [ready, settings]);

  const set = <K extends keyof BusinessSettings>(key: K, value: BusinessSettings[K]) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async () => {
    if (!form.businessName.trim() || !form.phone.trim() || !form.address.trim()) {
      setError("Business name, phone and address are required.");
      return;
    }
    if (form.taxPercent < 0 || form.taxPercent > 100) { setError("Tax must be between 0 and 100."); return; }
    setSaving(true);
    try {
      await updateSettings(form);
      toast("Settings saved on this device.");
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save settings.");
    } finally { setSaving(false); }
  };

  const handleLogo = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setError("Choose an image file for the logo."); return; }
    if (file.size > 1024 * 1024) { setError("Logo must be smaller than 1 MB."); return; }
    const reader = new FileReader();
    reader.onload = () => set("logoDataUrl", String(reader.result));
    reader.onerror = () => setError("Unable to read the logo file.");
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      <header><h1 className="font-headline text-headline-lg text-on-surface">Settings</h1><p className="font-body text-body-sm text-on-surface-variant">Business details are stored on this device</p></header>

      <section className="card flex flex-col gap-gutter-lg p-gutter-lg">
        <h2 className="section-title">Business profile</h2>
        <div className="flex flex-wrap items-center gap-gutter-lg">
          {form.logoDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.logoDataUrl} alt="Business logo preview" className="h-16 w-16 rounded-md border border-outline-variant object-cover" />
          ) : (
            <span className="flex h-16 w-16 items-center justify-center rounded-md bg-primary font-headline text-headline-md text-on-primary">Q</span>
          )}
          <label className="btn-secondary cursor-pointer"><Upload size={18} /> Upload logo<input type="file" accept="image/*" className="hidden" onChange={(e) => handleLogo(e.target.files?.[0])} /></label>
          {form.logoDataUrl && <button type="button" onClick={() => set("logoDataUrl", undefined)} className="font-label text-label-md text-error hover:underline">Remove logo</button>}
        </div>
        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
          <label className="sm:col-span-2"><span className="field-label">Business name *</span><input className="field" value={form.businessName} onChange={(e) => set("businessName", e.target.value)} /></label>
          <label><span className="field-label">Phone number *</span><input className="field" type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} /></label>
          <label><span className="field-label">Email</span><input className="field" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} /></label>
          <label className="sm:col-span-2"><span className="field-label">Business address *</span><input className="field" value={form.address} onChange={(e) => set("address", e.target.value)} /></label>
        </div>
      </section>

      <section className="card flex flex-col gap-gutter-lg p-gutter-lg">
        <h2 className="section-title">Billing preferences</h2>
        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
          <label><span className="field-label">Currency</span><select className="field" value={form.currency} onChange={(e) => set("currency", e.target.value)}>{currencies.map((currency) => <option key={currency} value={currency}>{currency}</option>)}</select></label>
          <label><span className="field-label">Default tax (%)</span><input className="field" type="number" min="0" max="100" step="0.01" value={form.taxPercent} onChange={(e) => set("taxPercent", Number(e.target.value))} /></label>
          <label><span className="field-label">Invoice prefix</span><input className="field" value={form.invoicePrefix} onChange={(e) => set("invoicePrefix", e.target.value)} /></label>
          <label><span className="field-label">Estimate prefix</span><input className="field" value={form.estimatePrefix} onChange={(e) => set("estimatePrefix", e.target.value)} /></label>
          <label><span className="field-label">Next invoice number</span><input className="field" type="number" min="1" value={form.nextInvoiceNumber} onChange={(e) => set("nextInvoiceNumber", Number(e.target.value))} /></label>
          <label><span className="field-label">Next estimate number</span><input className="field" type="number" min="1" value={form.nextEstimateNumber} onChange={(e) => set("nextEstimateNumber", Number(e.target.value))} /></label>
        </div>
        {error && <p className="font-body text-body-sm text-error">{error}</p>}
        <div className="flex flex-wrap gap-gutter-sm"><button type="button" onClick={submit} disabled={saving} className="btn-primary"><Save size={18} /> {saving ? "Saving…" : "Save settings"}</button></div>
      </section>

      <section className="card flex flex-col gap-gutter-md p-gutter-lg">
        <h2 className="section-title">Local data</h2>
        <p className="font-body text-body-md text-on-surface-variant">All documents, customers and services are stored in IndexedDB on this device. Resetting restores the original demo data included with QuickBill.</p>
        <button type="button" onClick={async () => { if (window.confirm("Reset all local data to the original demo data?")) { await resetDemoData(); toast("Demo data restored."); } }} className="btn-secondary w-fit"><RotateCcw size={18} /> Reset demo data</button>
      </section>
    </div>
  );
}
