"use client";

import {
  Bolt,
  CloudOff,
  CloudUpload,
  FileText,
  Home,
  Menu,
  Plus,
  Settings,
  Users,
  Wrench,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useData } from "./DataProvider";

const nav = [
  { href: "/", label: "Home", icon: Home },
  { href: "/invoices", label: "Documents", icon: FileText },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/services", label: "Services", icon: Wrench },
  { href: "/settings", label: "Settings", icon: Settings },
];

function useOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return online;
}

function QuickCreateMenu({ onClose }: { onClose: () => void }) {
  return (
    <div className="absolute right-0 top-12 z-50 w-56 overflow-hidden rounded-md border border-outline-variant bg-surface-container-lowest shadow-lg">
      <Link href="/invoices/new" onClick={onClose} className="flex items-center gap-gutter-sm px-gutter-lg py-gutter-md text-body-md text-on-surface hover:bg-surface-container-low">
        <FileText size={18} className="text-primary" /> New invoice
      </Link>
      <Link href="/estimates/new" onClick={onClose} className="flex items-center gap-gutter-sm px-gutter-lg py-gutter-md text-body-md text-on-surface hover:bg-surface-container-low">
        <FileText size={18} className="text-primary" /> New estimate
      </Link>
      <Link href="/customers" onClick={onClose} className="flex items-center gap-gutter-sm px-gutter-lg py-gutter-md text-body-md text-on-surface hover:bg-surface-container-low">
        <Users size={18} className="text-primary" /> Add customer
      </Link>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const online = useOnline();
  const { documents, settings, ready } = useData();
  const [menuOpen, setMenuOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const pending = documents.filter((doc) => doc.syncState === "pending").length;

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const initials = settings.businessName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-outline-variant/60 bg-surface-container-lowest p-gutter-xl lg:flex">
        <div className="flex flex-col gap-gutter-xl">
          <Link href="/" className="flex items-center gap-gutter-md">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-on-primary shadow-sm">
              <Bolt size={22} fill="currentColor" />
            </span>
            <span className="flex flex-col">
              <span className="font-headline text-headline-sm text-on-surface">QuickBill</span>
              <span className="font-body text-body-sm text-on-surface-variant">Offline-Ready</span>
            </span>
          </Link>
          <nav aria-label="Primary" className="flex flex-col gap-gutter-xs">
            {nav.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-gutter-md rounded-md px-gutter-md py-gutter-md font-label text-label-lg transition-colors duration-state-change ${isActive(item.href) ? "bg-surface-container-low text-primary" : "text-on-surface-variant hover:bg-surface-container-low/60"}`}
                >
                  <Icon size={20} fill={isActive(item.href) ? "currentColor" : "none"} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <Link href="/sync" className={`flex items-center gap-gutter-sm rounded-md border p-gutter-md ${online && pending === 0 ? "border-outline-variant/50 bg-surface-container-low" : "border-warning/30 bg-warning-container"}`}>
          {online && pending === 0 ? <CloudUpload size={16} className="text-success" /> : <CloudOff size={16} className="text-warning" />}
          <span className={`font-label text-label-md ${online && pending === 0 ? "text-on-surface" : "text-on-warning-container"}`}>
            {online && pending === 0 ? "Synced · Online" : pending > 0 ? `${pending} pending sync` : "Offline mode"}
          </span>
        </Link>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-outline-variant/60 bg-surface-container-lowest px-gutter-lg py-gutter-md lg:px-gutter-xl">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-gutter-md">
            <div className="flex min-w-0 items-center gap-gutter-md">
              <button type="button" aria-label="Open menu" onClick={() => setMenuOpen(true)} className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-on-primary lg:hidden">
                <Menu size={20} />
              </button>
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-on-primary lg:hidden">
                <Bolt size={20} fill="currentColor" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-body text-body-sm text-on-surface-variant">
                  {ready ? `Welcome back · ${settings.businessName}` : "Loading your workspace…"}
                </p>
                <h1 className="truncate font-headline text-headline-sm text-on-surface">{settings.businessName}</h1>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-gutter-sm">
              <span className={`badge ${online && pending === 0 ? "bg-success-container text-on-success-container" : "bg-warning-container text-on-warning-container"}`}>
                <span className={`h-2 w-2 rounded-full ${online && pending === 0 ? "bg-success" : "bg-warning"}`} />
                {online && pending === 0 ? "Synced" : pending > 0 ? "Pending sync" : "Offline"}
              </span>
              <div className="relative">
                <button type="button" aria-label="Quick create" onClick={() => setQuickOpen((v) => !v)} className="flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant/60 bg-surface-container-low text-primary transition-colors hover:bg-surface-container">
                  <Plus size={20} />
                </button>
                {quickOpen && <QuickCreateMenu onClose={() => setQuickOpen(false)} />}
              </div>
              <Link href="/settings" aria-label="Business settings" className="hidden h-10 w-10 items-center justify-center rounded-full border border-outline-variant/60 bg-surface-container-low font-label text-label-md text-primary transition-colors hover:bg-surface-container sm:flex">
                {initials || "QB"}
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 px-gutter-lg py-gutter-lg pb-24 lg:px-gutter-xl lg:pb-gutter-xl">
          <div className="mx-auto max-w-5xl">{children}</div>
        </main>
      </div>

      <nav aria-label="Bottom Navigation" className="fixed inset-x-0 bottom-0 z-30 border-t border-outline-variant/70 bg-surface-container-lowest px-gutter-sm py-gutter-xs lg:hidden">
        <ul className="grid grid-cols-5 items-center">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link href={item.href} className={`flex flex-col items-center justify-center gap-0.5 py-gutter-xs ${isActive(item.href) ? "text-primary" : "text-on-surface-variant"}`}>
                  <Icon size={22} fill={isActive(item.href) ? "currentColor" : "none"} />
                  <span className="font-label text-label-sm">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-black/30" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85%] bg-surface-container-lowest p-gutter-xl shadow-xl">
            <div className="mb-gutter-xl flex items-center justify-between">
              <div className="flex items-center gap-gutter-md">
                <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-on-primary"><Bolt size={22} fill="currentColor" /></span>
                <span className="font-headline text-headline-sm">QuickBill</span>
              </div>
              <button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)}><X size={22} /></button>
            </div>
            <nav className="flex flex-col gap-gutter-xs">
              {nav.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className={`flex items-center gap-gutter-md rounded-md px-gutter-md py-gutter-md font-label text-label-lg ${isActive(item.href) ? "bg-surface-container-low text-primary" : "text-on-surface-variant"}`}>
                    <Icon size={20} /> {item.label}
                  </Link>
                );
              })}
              <Link href="/sync" onClick={() => setMenuOpen(false)} className={`flex items-center gap-gutter-md rounded-md px-gutter-md py-gutter-md font-label text-label-lg ${pathname === "/sync" ? "bg-surface-container-low text-primary" : "text-on-surface-variant"}`}>
                <CloudUpload size={20} /> Offline & sync
              </Link>
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}
