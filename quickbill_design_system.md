---
name: "QuickBill Precision"
description: "An offline-ready, mobile-first SaaS billing and invoicing design system built around high-trust cobalt blue, dark navy typography, and crisp white elevated cards."
---

## Overview

QuickBill Precision is a modern, business-oriented design system crafted for field technicians, tradespeople, freelancers, and small independent businesses. It pairs a high-trust cobalt blue primary palette with deep navy headings and cool light-grey/ice-blue surfaces so invoices, estimates, and payment totals scan in seconds—even on a phone in bright outdoor light or when working offline.

The visual style is **Corporate / Modern**: clean geometry, generous breathing room, crisp white cards with subtle ambient elevation, rounded corners, and unmistakable online/offline synchronization cues.

## Colors

The palette anchors on a trustworthy cobalt blue (`primary`) paired with dark navy text (`on-surface`) and crisp white card surfaces (`surface-container-lowest`) resting on a cool light-slate canvas (`surface`). Semantic status colors (`success`, `warning`, `error`) are reserved strictly for payment states (Paid, Pending Sync, Overdue) and synchronization indicators.

- **Primary:** Cobalt blue for primary CTAs, active navigation, and brand identity.
- **Secondary:** Cool slate-navy for secondary actions, metadata, and neutral badges.
- **Success / Warning / Error:** Dedicated status roles for Paid/Synced (green), Pending Sync/Partially Paid (orange), and Overdue/Offline Error (red).

```yaml
colors:
  light:
    primary: "#0037B0"
    on-primary: "#FFFFFF"
    primary-container: "#1D4ED8"
    on-primary-container: "#CAD3FF"
    secondary: "#565E74"
    on-secondary: "#FFFFFF"
    secondary-container: "#DAE2FD"
    on-secondary-container: "#5C647A"
    tertiary: "#7F2500"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#A73400"
    on-tertiary-container: "#FFC9B7"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    success: "#006D30"
    on-success: "#FFFFFF"
    success-container: "#95F8A7"
    on-success-container: "#00210A"
    warning: "#AC3400"
    on-warning: "#FFFFFF"
    warning-container: "#FFDBD0"
    on-warning-container: "#390C00"
    background: "#F8F9FF"
    on-background: "#0B1C30"
    surface: "#F8F9FF"
    surface-dim: "#CBDBF5"
    surface-bright: "#F8F9FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#EFF4FF"
    surface-container: "#E5EEFF"
    surface-container-high: "#DCE9FF"
    surface-container-highest: "#D3E4FE"
    on-surface: "#0B1C30"
    surface-variant: "#E0E1F4"
    on-surface-variant: "#434655"
    outline: "#747686"
    outline-variant: "#C4C5D7"
    inverse-surface: "#213145"
    inverse-on-surface: "#EAF1FF"
    inverse-primary: "#B7C4FF"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

QuickBill uses **Red Hat Display** for geometric, authoritative dark-navy headings and prominent invoice totals; **Commissioner** for clean, legible form labels and body copy on mobile screens; and **Spline Sans Mono** with `tabular-nums` for invoice numbers, line-item prices, and currency totals.

```yaml
typography:
  display-lg:
    fontFamily: "Red Hat Display"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Red Hat Display"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Red Hat Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Red Hat Display"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Red Hat Display"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Commissioner"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Commissioner"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  mono-lg:
    fontFamily: "Spline Sans Mono"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.25px
```

## Layout & Spacing

QuickBill is **mobile-first** with a fluid single-column layout on phones (`390px`), expanding cleanly to a 2-column or 12-column responsive grid with a persistent left navigation rail on tablets (`768px`) and desktops (`1280px+`). All spacing follows a strict 4px/8px grid. Mobile touch targets are at least `44px` tall, and bottom navigation bars reserve `80px` of bottom padding on mobile main content.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 16px
```

## Elevation & Depth

Hierarchy relies on **tonal surface contrast** (`surface` canvas behind `surface-container-lowest` white cards) paired with **subtle ambient shadows** (`shadow-sm` / `0 2px 8px rgba(11, 28, 48, 0.06)`) and crisp `1px` `outline-variant` borders on inputs and printable invoice sheets. Avoid heavy drop shadows or glassmorphic blurs.

## Shapes

Rounded corners soften the business-tool feel while keeping tables and invoice sheets crisp. Interactive buttons and inputs use `10px`–`12px` (`md`), main cards use `16px` (`lg`), and status pills use `9999px` (`full`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel immediate and dependable for field workers on the go. Button presses and tab switches complete within `120ms`; drawers, modals, and step transitions decelerate over `220ms`. Respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and color.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Direct, reassuring, and practical. No marketing fluff.
- **Capitalisation:** Sentence case for body, banners, and form labels; Title Case for navigation items, card headings, and primary action buttons (e.g., `Create Invoice`, `Download PDF`, `Retry Sync`).
- **Terminology:** Always use *Invoice*, *Estimate*, *Receipt*, *Customer*, and *Service*. Never mix *Quote* and *Estimate* in the same control, or *Client* and *Customer*.
- **Offline states:** Never imply cloud backup when offline. Always show *"Saved on this device"* or *"Your documents are saved on this device and will sync when you're back online."* alongside an orange `Pending Sync` badge.
- **Numbers & Currency:** Format currency with explicit code (`PKR 12,500`, `USD 450.00`) and `tabular-nums`. Dates use `DD MMM YYYY` (e.g., `18 Dec 2026`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
