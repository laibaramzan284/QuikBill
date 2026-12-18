import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/AppShell";
import { DataProvider } from "@/components/DataProvider";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { ToastProvider } from "@/components/Toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "QuickBill — Offline-Ready Invoice & Estimate Maker",
  description: "Create invoices and estimates offline on any device.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "QuickBill", statusBarStyle: "default" },
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0037B0",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@600;700&family=Commissioner:wght@400;600&family=Spline+Sans+Mono:wght@500;600&display=swap" rel="stylesheet" />
      </head>
      <body>
        <DataProvider>
          <ToastProvider>
            <ServiceWorkerRegister />
            <AppShell>{children}</AppShell>
          </ToastProvider>
        </DataProvider>
      </body>
    </html>
  );
}
