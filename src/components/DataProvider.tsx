"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  clearStore,
  defaultSettings,
  getAll,
  getSettings,
  put,
  remove,
  saveSettings,
  seedCustomers,
  seedDocuments,
  seedIfEmpty,
  seedServices,
  STORES,
} from "@/lib/db";
import type { BusinessSettings, Customer, DocumentRecord, Service } from "@/lib/types";

interface DataContextValue {
  ready: boolean;
  error: string | null;
  documents: DocumentRecord[];
  customers: Customer[];
  services: Service[];
  settings: BusinessSettings;
  saveDocument: (doc: DocumentRecord) => Promise<void>;
  deleteDocument: (id: string) => Promise<void>;
  saveCustomer: (customer: Customer) => Promise<void>;
  saveService: (service: Service) => Promise<void>;
  deleteService: (id: string) => Promise<void>;
  updateSettings: (settings: BusinessSettings) => Promise<void>;
  markAllSynced: () => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [settings, setSettings] = useState<BusinessSettings>(defaultSettings);

  const refresh = useCallback(async () => {
    const [docs, custs, svcs, cfg] = await Promise.all([
      getAll<DocumentRecord>(STORES.documents),
      getAll<Customer>(STORES.customers),
      getAll<Service>(STORES.services),
      getSettings(),
    ]);
    setDocuments(docs.sort((a, b) => b.updatedAt - a.updatedAt));
    setCustomers(custs);
    setServices(svcs);
    setSettings(cfg);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await seedIfEmpty();
        if (active) {
          await refresh();
          setReady(true);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Unable to load local data.");
          setReady(true);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [refresh]);

  const saveDocument = useCallback(
    async (doc: DocumentRecord) => {
      await put(STORES.documents, doc);
      const field = doc.kind === "invoice" ? "nextInvoiceNumber" : "nextEstimateNumber";
      const updated = { ...settings, [field]: Math.max(settings[field], Number(doc.number.split("-").pop()) + 1) };
      await saveSettings(updated);
      await refresh();
    },
    [refresh, settings],
  );

  const deleteDocument = useCallback(
    async (id: string) => {
      await remove(STORES.documents, id);
      await refresh();
    },
    [refresh],
  );

  const saveCustomer = useCallback(
    async (customer: Customer) => {
      await put(STORES.customers, customer);
      await refresh();
    },
    [refresh],
  );

  const saveService = useCallback(
    async (service: Service) => {
      await put(STORES.services, service);
      await refresh();
    },
    [refresh],
  );

  const deleteService = useCallback(
    async (id: string) => {
      await remove(STORES.services, id);
      await refresh();
    },
    [refresh],
  );

  const updateSettings = useCallback(
    async (next: BusinessSettings) => {
      await saveSettings(next);
      await refresh();
    },
    [refresh],
  );

  const markAllSynced = useCallback(async () => {
    await Promise.all(
      documents
        .filter((doc) => doc.syncState === "pending")
        .map((doc) => put(STORES.documents, { ...doc, syncState: "synced" })),
    );
    await refresh();
  }, [documents, refresh]);

  const resetDemoData = useCallback(async () => {
    await Promise.all([
      clearStore(STORES.documents),
      clearStore(STORES.customers),
      clearStore(STORES.services),
      clearStore(STORES.settings),
    ]);
    await Promise.all([
      ...seedDocuments().map((doc) => put(STORES.documents, doc)),
      ...seedCustomers().map((customer) => put(STORES.customers, customer)),
      ...seedServices().map((service) => put(STORES.services, service)),
      saveSettings(defaultSettings),
    ]);
    await refresh();
  }, [refresh]);

  const value = useMemo<DataContextValue>(
    () => ({
      ready,
      error,
      documents,
      customers,
      services,
      settings,
      saveDocument,
      deleteDocument,
      saveCustomer,
      saveService,
      deleteService,
      updateSettings,
      markAllSynced,
      resetDemoData,
    }),
    [
      ready,
      error,
      documents,
      customers,
      services,
      settings,
      saveDocument,
      deleteDocument,
      saveCustomer,
      saveService,
      deleteService,
      updateSettings,
      markAllSynced,
      resetDemoData,
    ],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used inside DataProvider");
  return ctx;
}
