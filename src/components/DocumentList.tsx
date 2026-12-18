"use client";

import { FilePlus2, Pencil, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useData } from "./DataProvider";
import { calcTotals, formatCurrency, formatDate, statusFromDoc } from "@/lib/calc";
import type { DocKind, Status } from "@/lib/types";
import { StatusBadge, SyncBadge } from "./StatusBadge";
import { useToast } from "./Toast";

const filters: Array<{ value: "all" | Status; label: string }> = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "unpaid", label: "Unpaid" },
  { value: "pending", label: "Pending" },
  { value: "overdue", label: "Overdue" },
];

export function DocumentList({ kind }: { kind: DocKind }) {
  const router = useRouter();
  const { toast } = useToast();
  const { documents, settings, deleteDocument } = useData();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | Status>("all");
  const isEstimate = kind === "estimate";
  const label = isEstimate ? "estimate" : "invoice";

  const rows = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return documents
      .filter((doc) => doc.kind === kind)
      .filter((doc) => (filter === "all" ? true : statusFromDoc(doc) === filter))
      .filter((doc) => !normalized || [doc.number, doc.customerName, doc.customerPhone].some((v) => v.toLowerCase().includes(normalized)))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [documents, filter, kind, query]);

  const remove = async (id: string, number: string) => {
    if (!window.confirm(`Delete ${number}? This cannot be undone.`)) return;
    try {
      await deleteDocument(id);
      toast(`${number} deleted.`);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Unable to delete the document.", "error");
    }
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">{isEstimate ? "Estimates" : "Invoices"}</h1>
          <p className="font-body text-body-sm text-on-surface-variant">{rows.length} {label}{rows.length === 1 ? "" : "s"} found</p>
        </div>
        <Link href={isEstimate ? "/estimates/new" : "/invoices/new"} className="btn-primary"><FilePlus2 size={18} /> New {label}</Link>
      </header>

      <section className="card flex flex-col gap-gutter-md p-gutter-lg">
        <label className="relative block">
          <Search size={18} className="absolute left-gutter-md top-1/2 -translate-y-1/2 text-on-surface-variant" />
          <input className="field pl-10" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search by number, customer or phone…`} aria-label={`Search ${label}s`} />
        </label>
        <div className="flex flex-wrap gap-gutter-sm">
          {filters.map((item) => (
            <button key={item.value} type="button" onClick={() => setFilter(item.value)} className={`rounded-full px-gutter-md py-gutter-xs font-label text-label-md transition-colors ${filter === item.value ? "bg-primary text-on-primary" : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"}`}>
              {item.label}
            </button>
          ))}
        </div>
      </section>

      <section className="card divide-y divide-outline-variant/40">
        {rows.length === 0 && (
          <div className="flex flex-col items-center gap-gutter-sm p-gutter-xl text-center">
            <p className="font-title text-title-md text-on-surface">No {label}s found</p>
            <p className="font-body text-body-md text-on-surface-variant">Try another search or create a new {label}.</p>
            <Link href={isEstimate ? "/estimates/new" : "/invoices/new"} className="btn-primary mt-gutter-sm">Create {label}</Link>
          </div>
        )}
        {rows.map((doc) => {
          const totals = calcTotals(doc.items, doc.discount, doc.taxPercent, doc.amountPaid);
          return (
            <div key={doc.id} className="flex flex-col gap-gutter-md p-gutter-lg sm:flex-row sm:items-center sm:justify-between">
              <Link href={`/documents/${doc.id}`} className="flex min-w-0 flex-1 flex-col gap-gutter-xs">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="font-mono text-mono-md tabular-nums text-primary">{doc.number}</span>
                  <StatusBadge status={statusFromDoc(doc)} />
                  <SyncBadge state={doc.syncState} />
                </div>
                <p className="truncate font-title text-title-md text-on-surface">{doc.customerName}</p>
                <p className="font-body text-body-sm tabular-nums text-on-surface-variant">{formatDate(doc.issueDate)} · {doc.customerPhone}</p>
              </Link>
              <div className="flex items-center justify-between gap-gutter-sm sm:justify-end">
                <span className="font-mono text-mono-md font-semibold tabular-nums text-on-surface">{formatCurrency(totals.grandTotal, settings.currency)}</span>
                <Link href={`/documents/${doc.id}?edit=1`} aria-label={`Edit ${doc.number}`} className="flex h-10 w-10 items-center justify-center rounded-md text-primary hover:bg-surface-container-low"><Pencil size={18} /></Link>
                <button type="button" aria-label={`Delete ${doc.number}`} onClick={() => remove(doc.id, doc.number)} className="flex h-10 w-10 items-center justify-center rounded-md text-error hover:bg-error-container/60"><Trash2 size={18} /></button>
              </div>
            </div>
          );
        })}
      </section>
      <p className="font-body text-body-sm text-on-surface-variant">Tip: click a document to preview, print or download its PDF.</p>
      <button type="button" className="hidden" onClick={() => router.refresh()} aria-hidden="true" />
    </div>
  );
}
