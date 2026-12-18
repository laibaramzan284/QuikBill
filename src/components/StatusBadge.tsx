import type { Status } from "@/lib/types";

const styles: Record<Status, string> = {
  paid: "bg-success-container text-on-success-container",
  unpaid: "bg-secondary-container text-on-secondary-container",
  pending: "bg-warning-container text-on-warning-container",
  overdue: "bg-error-container text-on-error-container",
  accepted: "bg-success-container text-on-success-container",
  draft: "bg-surface-container text-on-surface-variant",
};

const labels: Record<Status, string> = {
  paid: "Paid",
  unpaid: "Unpaid",
  pending: "Partially paid",
  overdue: "Overdue",
  accepted: "Accepted",
  draft: "Draft",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`badge ${styles[status]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {labels[status]}
    </span>
  );
}

export function SyncBadge({ state }: { state: "pending" | "synced" }) {
  return (
    <span className={`badge ${state === "pending" ? "bg-warning-container text-on-warning-container" : "bg-success-container text-on-success-container"}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {state === "pending" ? "Pending sync" : "Synced"}
    </span>
  );
}
