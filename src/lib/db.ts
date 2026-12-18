import type { BusinessSettings, Customer, DocumentRecord, Service } from "./types";
import { uid } from "./calc";

const DB_NAME = "quickbill-db";
const DB_VERSION = 1;

export const STORES = {
  documents: "documents",
  customers: "customers",
  services: "services",
  settings: "settings",
} as const;

export const defaultSettings: BusinessSettings = {
  businessName: "Tariq Cooling & Electric",
  phone: "+92 321 8451920",
  email: "billing@tariqcooling.pk",
  address: "Shop 14, Abid Market, Lahore",
  currency: "PKR",
  taxPercent: 0,
  invoicePrefix: "INV",
  estimatePrefix: "EST",
  nextInvoiceNumber: 44,
  nextEstimateNumber: 21,
};

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not available in this browser."));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORES.documents)) {
        const store = db.createObjectStore(STORES.documents, { keyPath: "id" });
        store.createIndex("kind", "kind", { unique: false });
        store.createIndex("updatedAt", "updatedAt", { unique: false });
      }
      if (!db.objectStoreNames.contains(STORES.customers)) {
        db.createObjectStore(STORES.customers, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORES.services)) {
        db.createObjectStore(STORES.services, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORES.settings)) {
        db.createObjectStore(STORES.settings, { keyPath: "key" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("Unable to open local database."));
  });
  return dbPromise;
}

function tx<T>(store: string, mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDB().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(store, mode);
        const request = run(transaction.objectStore(store));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error("Local database request failed."));
        transaction.onerror = () => reject(transaction.error || new Error("Local database transaction failed."));
      }),
  );
}

export async function getAll<T>(store: string): Promise<T[]> {
  return tx<T[]>(store, "readonly", (s) => s.getAll() as IDBRequest<T[]>);
}

export async function put<T>(store: string, value: T): Promise<void> {
  await tx(store, "readwrite", (s) => s.put(value as never) as IDBRequest<IDBValidKey>);
}

export async function remove(store: string, key: string): Promise<void> {
  await tx(store, "readwrite", (s) => s.delete(key) as IDBRequest<undefined>);
}

export async function clearStore(store: string): Promise<void> {
  await tx(store, "readwrite", (s) => s.clear() as IDBRequest<undefined>);
}

export async function getSettings(): Promise<BusinessSettings> {
  const rows = await getAll<{ key: string; value: BusinessSettings }>(STORES.settings);
  return rows[0]?.value || defaultSettings;
}

export async function saveSettings(value: BusinessSettings): Promise<void> {
  await put(STORES.settings, { key: "business", value });
}

export function seedCustomers(): Customer[] {
  return [
    { id: "cust-bilal", name: "Bilal Ahmed", phone: "+92 300 4128890", email: "bilal.ahmed@gmail.com", address: "House 24, Block C, Gulberg III, Lahore", createdAt: Date.now() },
    { id: "cust-alfatah", name: "Al-Fatah Electronics", phone: "+92 321 9981204", email: "info@alfatahelectronics.pk", address: "Main Boulevard, Gulberg II, Lahore", createdAt: Date.now() },
    { id: "cust-sadia", name: "Sadia Khan", phone: "+92 333 5510291", email: "sadia.khan@example.com", address: "Block D, Model Town, Lahore", createdAt: Date.now() },
    { id: "cust-zainab", name: "Zainab Studio", phone: "+92 345 7723100", email: "hello@zainabstudio.pk", address: "12 Garden Road, Lahore", createdAt: Date.now() },
  ];
}

export function seedServices(): Service[] {
  return [
    { id: "svc-ac-install", name: "Split AC Installation", description: "Split AC Installation (1.5 Ton)", qty: 1, unit: "unit", unitPrice: 5000 },
    { id: "svc-ac-repair", name: "AC Gas Refill & Service", description: "AC Gas Refill & Service", qty: 1, unit: "unit", unitPrice: 2000 },
    { id: "svc-wiring", name: "Electric Wiring Point", description: "Electric Wiring Point", qty: 1, unit: "point", unitPrice: 1500 },
    { id: "svc-plumbing", name: "Pipe Leak Repair", description: "Pipe Leak Repair", qty: 1, unit: "job", unitPrice: 2500 },
  ];
}

export function seedDocuments(): DocumentRecord[] {
  const now = Date.now();
  const mk = (
    id: string,
    number: string,
    customer: Customer,
    issueDate: string,
    dueDate: string,
    description: string,
    qty: number,
    unit: string,
    unitPrice: number,
    discount: number,
    amountPaid: number,
    status: DocumentRecord["status"],
    syncState: DocumentRecord["syncState"],
    kind: DocumentRecord["kind"] = "invoice",
  ): DocumentRecord => ({
    id,
    kind,
    number,
    customerId: customer.id,
    customerName: customer.name,
    customerPhone: customer.phone,
    customerEmail: customer.email,
    customerAddress: customer.address,
    issueDate,
    dueDate,
    items: [{ id: uid("item"), description, qty, unit, unitPrice }],
    discount,
    taxPercent: 0,
    amountPaid,
    status,
    syncState,
    paymentTerms: "Due within 7 days via Cash or JazzCash",
    notes: "30-day workmanship warranty included. Thank you for your business.",
    createdAt: now,
    updatedAt: now,
  });

  const customers = seedCustomers();
  return [
    mk("doc-042", "INV-2026-042", customers[0], "2026-12-18", "2026-12-25", "Split AC Installation (1.5 Ton)", 2, "unit", 5000, 500, 0, "unpaid", "pending"),
    mk("doc-041", "INV-2026-041", customers[1], "2026-12-16", "2026-12-23", "Annual AC maintenance service", 1, "job", 14500, 0, 14500, "paid", "synced"),
    mk("doc-040", "INV-2026-040", customers[2], "2026-12-11", "2026-12-18", "Electric wiring and switch board", 1, "job", 8500, 0, 0, "unpaid", "synced"),
    mk("doc-est-019", "EST-2026-019", customers[3], "2026-12-09", "2026-12-20", "Complete office AC setup", 1, "job", 18000, 0, 0, "accepted", "synced", "estimate"),
    mk("doc-est-020", "EST-2026-020", customers[2], "2026-12-18", "2026-12-28", "Kitchen plumbing renovation", 1, "job", 6500, 0, 0, "draft", "pending", "estimate"),
  ];
}

export async function seedIfEmpty(): Promise<void> {
  const [settings, customers, services, documents] = await Promise.all([
    getAll<{ key: string; value: BusinessSettings }>(STORES.settings),
    getAll<Customer>(STORES.customers),
    getAll<Service>(STORES.services),
    getAll<DocumentRecord>(STORES.documents),
  ]);
  if (settings.length === 0) await saveSettings(defaultSettings);
  if (customers.length === 0) await Promise.all(seedCustomers().map((c) => put(STORES.customers, c)));
  if (services.length === 0) await Promise.all(seedServices().map((s) => put(STORES.services, s)));
  if (documents.length === 0) await Promise.all(seedDocuments().map((d) => put(STORES.documents, d)));
}
