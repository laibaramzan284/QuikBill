"use client";

import { calcTotals, formatCurrency, formatDate } from "@/lib/calc";
import type { BusinessSettings, DocumentRecord } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

interface Props {
  doc: DocumentRecord;
  settings: BusinessSettings;
  sheetRef?: React.Ref<HTMLElement>;
}

export function DocumentSheet({ doc, settings, sheetRef }: Props) {
  const totals = calcTotals(doc.items, doc.discount, doc.taxPercent, doc.amountPaid);
  const currency = settings.currency || "PKR";
  const isEstimate = doc.kind === "estimate";

  return (
    <article ref={sheetRef} className="print-area flex flex-col gap-gutter-xl rounded-lg border border-outline-variant/70 bg-surface-container-lowest p-gutter-xl shadow-card">
      <header className="flex flex-col justify-between gap-gutter-lg border-b border-outline-variant/60 pb-gutter-lg sm:flex-row sm:items-start">
        <div className="flex items-start gap-gutter-md">
          {settings.logoDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={settings.logoDataUrl} alt="Business logo" className="h-12 w-12 shrink-0 rounded-md object-cover" />
          ) : (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-primary text-on-primary">
              <span className="font-headline text-headline-md">Q</span>
            </div>
          )}
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-on-surface">{settings.businessName}</h2>
            <p className="font-body text-body-sm text-on-surface-variant">{settings.address}</p>
            <p className="font-body text-body-sm tabular-nums text-on-surface-variant">{settings.phone} · {settings.email}</p>
          </div>
        </div>
        <div className="flex flex-col gap-gutter-xs sm:text-right">
          <span className="font-label text-label-md uppercase tracking-wider text-primary">{isEstimate ? "Estimate" : "Invoice"}</span>
          <p className="font-mono text-mono-lg tabular-nums text-on-surface">{doc.number}</p>
          <p className="font-body text-body-sm tabular-nums text-on-surface-variant">Issued: {formatDate(doc.issueDate)}</p>
          <p className="font-body text-body-sm tabular-nums text-on-surface-variant">Due: {formatDate(doc.dueDate)}</p>
          <div className="mt-gutter-xs sm:flex sm:justify-end"><StatusBadge status={doc.status} /></div>
        </div>
      </header>

      <section className="flex flex-col gap-gutter-xs">
        <h3 className="font-label text-label-md uppercase text-on-surface-variant">Bill to</h3>
        <p className="font-title text-title-md text-on-surface">{doc.customerName}</p>
        <p className="font-body text-body-md text-on-surface-variant">{doc.customerAddress}</p>
        <p className="font-body text-body-sm tabular-nums text-on-surface-variant">{doc.customerPhone}{doc.customerEmail ? ` · ${doc.customerEmail}` : ""}</p>
      </section>

      <div className="w-full overflow-x-auto rounded-md border border-outline-variant/60">
        <table className="w-full min-w-[520px] border-collapse text-left">
          <thead>
            <tr className="border-b border-outline-variant/60 bg-surface-container-low">
              <th className="px-gutter-md py-gutter-md font-label text-label-sm text-on-surface-variant">Service / item</th>
              <th className="px-gutter-sm py-gutter-md text-right font-label text-label-sm text-on-surface-variant">Qty</th>
              <th className="px-gutter-sm py-gutter-md text-right font-label text-label-sm text-on-surface-variant">Rate</th>
              <th className="px-gutter-md py-gutter-md text-right font-label text-label-sm text-on-surface-variant">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/40">
            {doc.items.map((item) => (
              <tr key={item.id}>
                <td className="px-gutter-md py-gutter-md font-body text-body-md text-on-surface">
                  {item.description}
                  <span className="ml-gutter-xs font-label text-label-sm text-on-surface-variant">({item.unit})</span>
                </td>
                <td className="px-gutter-sm py-gutter-md text-right font-mono text-mono-md tabular-nums text-on-surface">{item.qty}</td>
                <td className="px-gutter-sm py-gutter-md text-right font-mono text-mono-md tabular-nums text-on-surface">{formatCurrency(item.unitPrice, currency)}</td>
                <td className="px-gutter-md py-gutter-md text-right font-mono text-mono-md tabular-nums text-on-surface">{formatCurrency(item.qty * item.unitPrice, currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col sm:items-end">
        <div className="flex w-full flex-col gap-gutter-sm rounded-md border border-outline-variant/50 bg-surface-container-low p-gutter-lg sm:w-80">
          <div className="flex items-center justify-between"><span className="font-body text-body-md text-on-surface-variant">Subtotal</span><span className="font-mono text-mono-md tabular-nums">{formatCurrency(totals.subtotal, currency)}</span></div>
          <div className="flex items-center justify-between"><span className="font-body text-body-md text-on-surface-variant">Discount</span><span className="font-mono text-mono-md tabular-nums text-success">- {formatCurrency(totals.discount, currency)}</span></div>
          <div className="flex items-center justify-between"><span className="font-body text-body-md text-on-surface-variant">Tax ({doc.taxPercent}%)</span><span className="font-mono text-mono-md tabular-nums">{formatCurrency(totals.tax, currency)}</span></div>
          <div className="mt-gutter-xs flex items-center justify-between border-t border-outline-variant/60 pt-gutter-sm">
            <span className="font-headline text-headline-sm text-on-surface">Grand total</span>
            <span className="font-headline text-headline-md tabular-nums text-primary">{formatCurrency(totals.grandTotal, currency)}</span>
          </div>
          {!isEstimate && (
            <>
              <div className="flex items-center justify-between"><span className="font-body text-body-md text-on-surface-variant">Amount paid</span><span className="font-mono text-mono-md tabular-nums">{formatCurrency(totals.amountPaid, currency)}</span></div>
              <div className="flex items-center justify-between"><span className="font-body text-body-md text-on-surface-variant">Remaining balance</span><span className="font-mono text-mono-md tabular-nums text-warning">{formatCurrency(totals.balance, currency)}</span></div>
            </>
          )}
        </div>
      </div>

      {(doc.paymentTerms || doc.notes) && (
        <footer className="flex flex-col gap-gutter-xs border-t border-outline-variant/60 pt-gutter-lg">
          <p className="font-label text-label-md text-on-surface">Notes &amp; payment terms</p>
          <p className="font-body text-body-sm text-pretty text-on-surface-variant">{doc.paymentTerms} {doc.notes}</p>
        </footer>
      )}
    </article>
  );
}
