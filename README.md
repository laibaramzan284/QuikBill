# QuickBill — Offline-Ready Invoice & Estimate Maker

QuickBill is a Next.js + TypeScript application for electricians, plumbers, AC technicians, handymen and freelancers who need to create professional invoices and estimates even without internet access.

The UI preserves the imported Google Stitch visual identity: cobalt blue `#0037B0`, cool slate `#565E74`, warm terracotta `#7F2500`, white elevated cards, Red Hat Display headings and a responsive sidebar / bottom navigation.

## Features

- Dashboard with total invoices, paid invoices, pending invoices, earnings and recent documents
- Create, edit, preview, print, download and delete invoices
- Create, preview, edit and convert estimates into invoices
- Multiple line items with automatic subtotal, discount, tax, grand total, amount paid and balance
- Customer directory and reusable saved services
- Search and status filters for documents
- Business settings: logo, name, phone, address, currency, tax rate and numbering
- Fully local IndexedDB storage with demo data
- Offline banner, sync queue and PWA service worker
- Browser-native PDF generation from a real PDF blob (no server required)

## Tech stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Lucide icons
- IndexedDB
- PWA manifest and service worker

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Production build:

```bash
npm run build
npm start
```

## Offline / PWA notes

- Service worker registration happens only in production builds, so test offline support with `npm run build && npm start`.
- Data is stored in the browser under the `quickbill-db` IndexedDB database. Refreshing the page preserves data.
- The sync screen prepares documents for future cloud synchronization. It does not pretend to sync to a backend — it clears the local pending queue only when the browser is online.
- Fonts load from Google Fonts on first visit and use local fallbacks when offline.

## Project structure

```text
src/
  app/                 App Router pages
  components/          Reusable UI and data providers
  lib/                 IndexedDB, calculations and PDF generation
  public/              Manifest, service worker, icons, offline page
main_dashboard/        Original Stitch export (preserved)
create_invoice/        Original Stitch export (preserved)
invoice_preview/       Original Stitch export (preserved)
offline_mode_sync/     Original Stitch export (preserved)
quickbill_design_system.md
```

## Demo data

On first launch QuickBill seeds four customers, four services and five documents. Use **Settings → Reset demo data** to restore them at any time.
