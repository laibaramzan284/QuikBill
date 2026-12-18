"use client";

import { ArrowRight, CircleDollarSign, Clock3, FilePlus2, FileText, ReceiptText, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { SyncBadge, StatusBadge } from "@/components/StatusBadge";
import { useData } from "@/components/DataProvider";
import { calcTotals, formatCurrency, formatDate, statusFromDoc } from "@/lib/calc";

export default function DashboardPage() {
  const { ready, documents, settings } = useData();
  const stats = useMemo(() => {
    const invoices = documents.filter((doc) => doc.kind === "invoice");
    const paid = invoices.filter((doc) => statusFromDoc(doc) === "paid");
    const pending = invoices.filter((doc) => ["pending", "unpaid", "overdue"].includes(statusFromDoc(doc)));
    const earnings = paid.reduce((sum, doc) => sum + calcTotals(doc.items, doc.discount, doc.taxPercent, doc.amountPaid).grandTotal, 0);
    const outstanding = pending.reduce((sum, doc) => sum + calcTotals(doc.items, doc.discount, doc.taxPercent, doc.amountPaid).balance, 0);
    return { invoices: invoices.length, paid: paid.length, pending: pending.length, earnings, outstanding };
  }, [documents]);

  const recent = [...documents].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 5);
  const currency = settings.currency || "PKR";

  const cards = [
    { title: "Total invoices", value: String(stats.invoices), sub: `${documents.filter((d) => d.kind === "estimate").length} estimates`, icon: ReceiptText, iconClass: "bg-surface-container-low text-primary" },
    { title: "Paid invoices", value: String(stats.paid), sub: "Fully settled", icon: CircleDollarSign, iconClass: "bg-success-container text-on-success-container" },
    { title: "Pending invoices", value: String(stats.pending), sub: formatCurrency(stats.outstanding, currency), icon: Clock3, iconClass: "bg-warning-container text-on-warning-container" },
    { title: "Total earnings", value: formatCurrency(stats.earnings, currency), sub: "Paid invoices total", icon: TrendingUp, iconClass: "bg-surface-container-low text-primary" },
  ];

  const actions = [
    { href: "/invoices/new", label: "Create invoice", sub: "Ready in 30s", icon: FilePlus2, primary: true },
    { href: "/estimates/new", label: "Create estimate", sub: "Send quote", icon: FileText },
    { href: "/customers", label: "Add customer", sub: "Save contact", icon: ReceiptText },
    { href: "/services", label: "Add service", sub: "Set default rate", icon: TrendingUp },
  ];

  return (
    <div className="flex flex-col gap-gutter-xl">
      <section className="flex flex-col gap-gutter-md">
        <h2 className="section-title">Business overview</h2>
        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <article key={card.title} className="card flex h-full flex-col justify-between gap-gutter-sm p-gutter-lg">
                <header className="flex items-center justify-between gap-gutter-xs">
                  <h3 className="font-label text-label-md text-on-surface-variant">{card.title}</h3>
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-sm ${card.iconClass}`}><Icon size={18} /></span>
                </header>
                <div>
                  <p className="font-headline text-headline-md tabular-nums text-on-surface">{ready ? card.value : "—"}</p>
                  <p className="font-body text-body-sm text-on-surface-variant">{card.sub}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="flex flex-col gap-gutter-md">
        <h2 className="section-title">Quick actions</h2>
        <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2 lg:grid-cols-4">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.href} href={action.href} className={`flex h-full items-center gap-gutter-md rounded-lg p-gutter-lg shadow-sm transition-colors duration-state-change ${action.primary ? "bg-primary text-on-primary hover:bg-primary-container" : "card hover:border-primary hover:bg-surface-container-low/50"}`}>
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${action.primary ? "bg-on-primary/15" : "bg-surface-container-low text-primary"}`}><Icon size={22} /></span>
                <span className="flex flex-col">
                  <span className="font-label text-label-lg">{action.label}</span>
                  <span className={`font-body text-body-sm ${action.primary ? "text-on-primary/80" : "text-on-surface-variant"}`}>{action.sub}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 className="section-title">Recent documents</h2>
          <Link href="/invoices" className="flex items-center gap-gutter-xs font-label text-label-md text-primary hover:underline">View all <ArrowRight size={16} /></Link>
        </div>
        <div className="card divide-y divide-outline-variant/40">
          {recent.length === 0 && <p className="p-gutter-lg font-body text-body-md text-on-surface-variant">No documents yet. Create your first invoice to get started.</p>}
          {recent.map((doc) => {
            const totals = calcTotals(doc.items, doc.discount, doc.taxPercent, doc.amountPaid);
            return (
              <Link key={doc.id} href={`/documents/${doc.id}`} className="flex items-center justify-between gap-gutter-md p-gutter-lg transition-colors hover:bg-surface-container-low/40">
                <div className="flex min-w-0 flex-col gap-gutter-xs">
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <span className="font-mono text-mono-md tabular-nums text-primary">{doc.number}</span>
                    <SyncBadge state={doc.syncState} />
                  </div>
                  <p className="truncate font-title text-title-md text-on-surface">{doc.customerName}</p>
                  <p className="font-body text-body-sm tabular-nums text-on-surface-variant">{formatDate(doc.issueDate)}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-gutter-xs">
                  <span className="font-mono text-mono-md font-semibold tabular-nums text-on-surface">{formatCurrency(totals.grandTotal, currency)}</span>
                  <StatusBadge status={statusFromDoc(doc)} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
