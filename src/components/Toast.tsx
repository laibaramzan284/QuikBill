"use client";

import { CheckCircle2, Info, XCircle } from "lucide-react";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type ToastKind = "success" | "error" | "info";
interface ToastItem { id: number; message: string; kind: ToastKind }
interface ToastContextValue { toast: (message: string, kind?: ToastKind) => void }

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const toast = useCallback((message: string, kind: ToastKind = "success") => {
    const id = Date.now() + Math.random();
    setItems((prev) => [...prev, { id, message, kind }]);
    setTimeout(() => setItems((prev) => prev.filter((item) => item.id !== id)), 2800);
  }, []);
  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed left-1/2 top-5 z-[100] flex w-[calc(100%-32px)] max-w-sm -translate-x-1/2 flex-col gap-gutter-sm" aria-live="polite">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-gutter-sm rounded-md bg-inverse-surface px-gutter-lg py-gutter-md text-body-md text-inverse-on-surface shadow-lg">
            {item.kind === "success" && <CheckCircle2 size={18} className="shrink-0 text-success-container" />}
            {item.kind === "error" && <XCircle size={18} className="shrink-0 text-error-container" />}
            {item.kind === "info" && <Info size={18} className="shrink-0 text-secondary-container" />}
            <span>{item.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}
