"use client";

import { DocumentForm } from "@/components/DocumentForm";
import { useData } from "@/components/DataProvider";

export default function EditDocumentPage({ params }: { params: { id: string } }) {
  const { ready, documents } = useData();
  const doc = documents.find((item) => item.id === params.id);
  if (!ready) return <p className="font-body text-body-md text-on-surface-variant">Loading document…</p>;
  if (!doc) return <p className="font-body text-body-md text-error">Document not found on this device.</p>;
  return <DocumentForm kind={doc.kind} documentId={doc.id} />;
}
