"use client";

import { ArrowLeft, CheckCircle2, Download, FileText, Pencil, Printer, Share2, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { DocumentSheet } from "@/components/DocumentSheet";
import { useData } from "@/components/DataProvider";
import { useToast } from "@/components/Toast";
import { StatusBadge, SyncBadge } from "@/components/StatusBadge";
import { calcTotals, formatCurrency, nextNumber, uid } from "@/lib/calc";
import { downloadInvoicePdf } from "@/lib/pdf";
import type { DocumentRecord } from "@/lib/types";

export default function DocumentPreviewPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { toast } = useToast();
  const { ready, documents, settings, saveDocument, deleteDocument } = useData();
  const sheetRef = useRef<HTMLElement>(null);
  const [busy, setBusy] = useState(false);
  const doc = documents.find((item) => item.id === params.id);

  if (!ready) return <p className="font-body text-body-md text-on-surface-variant">Loading document…</p>;
  if (!doc) return <p className="font-body text-body-md text-error">Document not found on this device.</p>;

  const totals = calcTotals(doc.items, doc.discount, doc.taxPercent, doc.amountPaid);
  const currency = settings.currency || "PKR";

  const markPaid = async () => {
    setBusy(true);
    try {
      await saveDocument({ ...doc, amountPaid: totals.grandTotal, status: "paid", updatedAt: Date.now() });
      toast("Invoice marked as paid.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Unable to update invoice.", "error");
    } finally {
      setBusy(false);
    }
  };

  const convert = async () => {
    setBusy(true);
    try {
      const converted: DocumentRecord = {
        ...doc,
        id: uid("doc"),
        kind: "invoice",
        number: nextNumber(settings.invoicePrefix, settings.nextInvoiceNumber),
        status: "unpaid",
        amountPaid: 0,
        syncState: "pending",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      await saveDocument(converted);
      await saveDocument({ ...doc, convertedToInvoiceId: converted.id, status: "accepted", updatedAt: Date.now() });
      toast(`Converted to ${converted.number}.`);
      router.push(`/documents/${converted.id}`);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Unable to convert estimate.", "error");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete ${doc.number}? This cannot be undone.`)) return;
    await deleteDocument(doc.id);
    toast(`${doc.number} deleted.`);
    router.push(doc.kind === "estimate" ? "/estimates" : "/invoices");
  };

  const share = () => {
    const text = `${doc.kind === "estimate" ? "Estimate" : "Invoice"} ${doc.number} for ${doc.customerName} — total ${formatCurrency(totals.grandTotal, currency)}, balance ${formatCurrency(totals.balance, currency)}.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      <header className="no-print sticky top-[68px] z-20 -mx-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant/60 bg-surface-container-lowest px-gutter-lg py-gutter-md lg:-mx-gutter-xl lg:px-gutter-xl">
        <div className="flex items-center gap-gutter-md">
          <Link href={doc.kind === "estimate" ? "/estimates" : "/invoices"} aria-label="Back" className="flex h-10 w-10 items-center justify-center rounded-md border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low"><ArrowLeft size={20} /></Link>
          <h1 className="font-headline text-headline-sm text-on-surface">{doc.kind === "estimate" ? "Estimate" : "Invoice"} preview</h1>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <StatusBadge status={doc.status} />
          <SyncBadge state={doc.syncState} />
        </div>
      </header>

      <DocumentSheet doc={doc} settings={settings} sheetRef={sheetRef} />

      <div className="no-print flex flex-col gap-gutter-sm">
        <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-3">
          <button type="button" onClick={share} className="btn bg-success text-on-success hover:opacity-95"><Share2 size={18} /> Share on WhatsApp</button>
          <button type="button" onClick={() => window.print()} className="btn-secondary"><Printer size={18} /> Print</button>
          <button type="button" onClick={() => downloadInvoicePdf(doc, settings)} className="btn-primary"><Download size={18} /> Download PDF</button>
        </div>
        <div className="grid grid-cols-2 gap-gutter-sm sm:grid-cols-4">
          <Link href={`/documents/${doc.id}/edit`} className="btn-soft"><Pencil size={18} /> Edit</Link>
          {doc.kind === "estimate" && !doc.convertedToInvoiceId && <button type="button" disabled={busy} onClick={convert} className="btn-soft"><FileText size={18} /> Convert to invoice</button>}
          {doc.kind === "invoice" && doc.status !== "paid" && <button type="button" disabled={busy} onClick={markPaid} className="btn-soft"><CheckCircle2 size={18} /> Mark paid</button>}
          <button type="button" onClick={remove} className="btn border border-error-container bg-error-container/40 text-error hover:bg-error-container"><Trash2 size={18} /> Delete</button>
        </div>
        <p className="text-center font-body text-body-sm text-on-surface-variant">Print or choose “Save as PDF” in your browser for a print-ready copy. Generated PDFs are created offline on this device.</p>
      </div>
    </div>
  );
}
