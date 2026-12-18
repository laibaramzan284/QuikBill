"use client";

import { ArrowLeft, CloudOff, CloudUpload, Plus, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useData } from "@/components/DataProvider";
import { useToast } from "@/components/Toast";
import { SyncBadge } from "@/components/StatusBadge";
import { calcTotals, formatCurrency, formatDate } from "@/lib/calc";

export default function SyncPage() {
  const { ready, documents, settings, markAllSynced } = useData();
  const { toast } = useToast();
  const [online, setOnline] = useState(true);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);

  const pending = documents.filter((doc) => doc.syncState === "pending");
  const synced = documents.filter((doc) => doc.syncState === "synced");

  const retry = async () => {
    if (!navigator.onLine) { toast("Still offline. Documents remain saved on this device.", "error"); return; }
    setSyncing(true);
    try {
      await markAllSynced();
      toast("Local queue cleared. Ready for future cloud sync.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Unable to update sync state.", "error");
    } finally { setSyncing(false); }
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <Link href="/" aria-label="Back to dashboard" className="flex h-10 w-10 items-center justify-center rounded-md border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low"><ArrowLeft size={20} /></Link>
          <div><h1 className="font-headline text-headline-sm text-on-surface">Offline &amp; sync</h1><p className="font-body text-body-sm text-on-surface-variant">Local device storage</p></div>
        </div>
        <span className={`badge ${online ? "bg-success-container text-on-success-container" : "bg-warning-container text-on-warning-container"}`}>
          {online ? <CloudUpload size={14} /> : <CloudOff size={14} />} {online ? "Online" : "Offline mode"}
        </span>
      </header>

      {!online && (
        <section role="status" className="flex items-start gap-gutter-md rounded-lg border border-warning/30 bg-warning-container p-gutter-lg">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-warning text-on-warning"><CloudOff size={22} /></span>
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-title text-title-md text-on-warning-container">You&apos;re working offline</h2>
            <p className="font-body text-body-md text-pretty text-on-warning-container">Your documents are saved on this device and will sync when you&apos;re back online.</p>
          </div>
        </section>
      )}

      <section className="card flex flex-col gap-gutter-lg p-gutter-xl">
        <div className="flex items-center justify-between gap-gutter-md">
          <div>
            <span className="font-label text-label-md text-on-surface-variant">Pending documents</span>
            <div className="mt-gutter-xs flex items-baseline gap-gutter-sm">
              <span className="font-headline text-headline-lg tabular-nums text-on-surface">{ready ? pending.length : "—"}</span>
              <span className="font-body text-body-md text-on-surface-variant">saved on this device</span>
            </div>
          </div>
          <span className="inline-flex h-9 min-w-9 items-center justify-center rounded-full bg-warning-container px-gutter-md font-label text-label-lg tabular-nums text-on-warning-container">{pending.length}</span>
        </div>
        <div className="flex items-center justify-between border-t border-outline-variant/40 pt-gutter-sm font-body text-body-sm text-on-surface-variant">
          <span>Cloud sync is prepared for a future online service</span>
          <span className={`font-label text-label-sm ${online ? "text-success" : "text-warning"}`}>{online ? "Network available" : "Waiting for network"}</span>
        </div>
        <div className="grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
          <button type="button" onClick={retry} disabled={syncing || pending.length === 0} className="btn-primary"><RefreshCw size={18} className={syncing ? "animate-spin" : ""} /> {syncing ? "Syncing…" : "Retry sync"}</button>
          <Link href="/invoices/new" className="btn-secondary"><Plus size={18} /> Create offline invoice</Link>
        </div>
      </section>

      <section className="flex flex-col gap-gutter-md">
        <h2 className="section-title">Device document queue</h2>
        <div className="card divide-y divide-outline-variant/40">
          {[...pending, ...synced].map((doc) => {
            const totals = calcTotals(doc.items, doc.discount, doc.taxPercent, doc.amountPaid);
            const changed = new Date(doc.updatedAt).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
            return (
              <div key={doc.id} className="flex flex-col gap-gutter-md p-gutter-lg sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-gutter-sm"><span className="font-mono text-mono-md tabular-nums text-primary">{doc.number}</span><SyncBadge state={doc.syncState} /></div>
                  <p className="truncate font-title text-title-md text-on-surface">{doc.customerName} · {formatCurrency(totals.grandTotal, settings.currency)}</p>
                  <p className="font-body text-body-sm text-on-surface-variant">{doc.syncState === "pending" ? "Saved on this device" : "Ready for cloud backup"} · {changed} · Due {formatDate(doc.dueDate)}</p>
                </div>
                <Link href={`/documents/${doc.id}`} className="btn-soft w-fit shrink-0">Open</Link>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
