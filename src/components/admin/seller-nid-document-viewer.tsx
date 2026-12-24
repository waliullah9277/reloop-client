"use client";

import { useEffect, useState } from "react";
import {
  Eye,
  FileCheck,
  FileText,
  LoaderCircle,
  AlertCircle,
  Download,
  ExternalLink,
} from "lucide-react";

import { toast } from "sonner";

import { getSellerNidDocument } from "@/services/admin-seller-document.service";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SellerNidDocumentViewerProps {
  userId: string;
  hasPrivateDocument: boolean;
  legacyDocumentUrl?: string;
}

export default function SellerNidDocumentViewer({
  userId,
  hasPrivateDocument,
  legacyDocumentUrl,
}: SellerNidDocumentViewerProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [documentUrl, setDocumentUrl] = useState<string | null>(null);
  const [contentType, setContentType] = useState("");
  const [fileName, setFileName] = useState("seller-nid-document");

  // Clean up generated browser object URLs.
  useEffect(() => {
    return () => {
      if (documentUrl) {
        URL.revokeObjectURL(documentUrl);
      }
    };
  }, [documentUrl]);

  async function handleViewDocument() {
    if (!hasPrivateDocument) {
      return;
    }

    if (documentUrl) {
      setOpen(true);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await getSellerNidDocument(userId);

      const objectUrl = URL.createObjectURL(result.blob);

      setDocumentUrl(objectUrl);
      setContentType(result.contentType);
      setFileName(result.fileName);

      setOpen(true);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to view NID document.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {hasPrivateDocument ? (
        <button
          type="button"
          onClick={handleViewDocument}
          disabled={loading}
          className="mt-1 inline-flex items-center gap-2 font-semibold text-[#E47B5D] transition hover:underline disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <LoaderCircle size={15} className="animate-spin" />
          ) : (
            <Eye size={15} />
          )}

          {loading ? "Loading document..." : "View NID Document"}
        </button>
      ) : legacyDocumentUrl ? (
        <a
          href={legacyDocumentUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-flex items-center gap-2 font-semibold text-[#E47B5D] hover:underline"
        >
          <ExternalLink size={15} />
          View Existing Document
        </a>
      ) : (
        <div className="mt-2 inline-flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700">
          <AlertCircle size={15} />
          NID Not Submitted
        </div>
      )}

      {error && !open && <p className="mt-2 text-xs text-red-600">{error}</p>}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg font-bold text-[#172B3A]">
              <FileCheck size={20} className="text-[#E47B5D]" />
              Seller NID Verification
            </DialogTitle>

            <DialogDescription>
              Private identity document submitted by this seller.
            </DialogDescription>
          </DialogHeader>

          {documentUrl && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-xl bg-[#F6F4EE] p-3">
                <FileText size={19} className="shrink-0 text-[#E47B5D]" />

                <p className="min-w-0 flex-1 truncate text-sm font-semibold text-[#172B3A]">
                  {fileName}
                </p>

                <a
                  href={documentUrl}
                  download={fileName}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#172B3A] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#29465b]"
                >
                  <Download size={14} />
                  Download
                </a>
              </div>

              <div className="flex min-h-[300px] items-center justify-center overflow-hidden rounded-xl border border-[#E2E0D8] bg-[#F6F4EE] p-2">
                {contentType === "application/pdf" ? (
                  <iframe
                    src={documentUrl}
                    title="Seller NID Document"
                    className="h-[65vh] min-h-[450px] w-full rounded-lg bg-white"
                  />
                ) : contentType.startsWith("image/") ? (
                  <img
                    src={documentUrl}
                    alt="Seller NID document"
                    className="max-h-[65vh] max-w-full rounded-lg object-contain"
                  />
                ) : (
                  <p className="text-sm text-red-600">
                    This document format cannot be previewed.
                  </p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
