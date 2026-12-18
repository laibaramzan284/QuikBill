import { calcTotals, formatCurrency, formatDate } from "./calc";
import type { BusinessSettings, DocumentRecord } from "./types";

function escapePdf(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function splitText(value: string, max = 72): string[] {
  const words = value.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > max) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = `${current} ${word}`.trim();
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

export function buildInvoicePdf(doc: DocumentRecord, settings: BusinessSettings): Blob {
  const totals = calcTotals(doc.items, doc.discount, doc.taxPercent, doc.amountPaid);
  const currency = settings.currency || "PKR";
  const label = doc.kind === "estimate" ? "Estimate" : "Invoice";
  const content: string[] = [];
  let y = 800;

  const text = (value: string, x: number, size = 11, bold = false) => {
    content.push(`BT /${bold ? "F2" : "F1"} ${size} Tf ${x} ${y} Td (${escapePdf(value)}) Tj ET`);
  };
  const line = () => {
    y -= 16;
  };
  const section = (value: string) => {
    text(value, 48, 13, true);
    line();
  };

  text(settings.businessName || "QuickBill", 48, 20, true);
  line();
  text(settings.address || "", 48, 10);
  line();
  text(`${settings.phone || ""}  ${settings.email || ""}`.trim(), 48, 10);
  line();
  text(`${label} ${doc.number}`, 360, 16, true);
  y -= 8;
  text(`Issued: ${formatDate(doc.issueDate)}    Due: ${formatDate(doc.dueDate)}`, 360, 10);
  y -= 26;

  section("Bill to");
  text(doc.customerName, 48, 12, true);
  line();
  text(doc.customerAddress, 48, 10);
  line();
  text(`${doc.customerPhone} ${doc.customerEmail || ""}`.trim(), 48, 10);
  y -= 22;

  section("Services & items");
  for (const item of doc.items) {
    text(`${item.qty} ${item.unit} x ${formatCurrency(item.unitPrice, currency)}`, 48, 10, true);
    line();
    for (const part of splitText(item.description, 80)) {
      text(part, 58, 10);
      line();
    }
    text(formatCurrency(item.qty * item.unitPrice, currency), 430, 10, true);
    y -= 10;
  }
  y -= 8;

  section("Summary");
  text(`Subtotal: ${formatCurrency(totals.subtotal, currency)}`, 300);
  line();
  text(`Discount: - ${formatCurrency(totals.discount, currency)}`, 300);
  line();
  text(`Tax (${totals.taxPercent}%): ${formatCurrency(totals.tax, currency)}`, 300);
  line();
  text(`Grand total: ${formatCurrency(totals.grandTotal, currency)}`, 300, 12, true);
  line();
  text(`Amount paid: ${formatCurrency(totals.amountPaid, currency)}`, 300);
  line();
  text(`Balance: ${formatCurrency(totals.balance, currency)}`, 300, 12, true);
  y -= 22;

  if (doc.paymentTerms || doc.notes) {
    section("Notes & payment terms");
    for (const part of splitText(`${doc.paymentTerms || ""} ${doc.notes || ""}`.trim(), 90)) {
      text(part, 48, 10);
      line();
    }
  }

  const objects: string[] = [];
  objects.push("<< /Type /Catalog /Pages 2 0 R >>");
  objects.push("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  objects.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>");
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
  const stream = content.join("\n");
  objects.push(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((obj, index) => {
    offsets.push(pdf.length);
    pdf += `${index + 1} 0 obj\n${obj}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([pdf], { type: "application/pdf" });
}

export function downloadInvoicePdf(doc: DocumentRecord, settings: BusinessSettings): void {
  const blob = buildInvoicePdf(doc, settings);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${doc.number}.pdf`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
