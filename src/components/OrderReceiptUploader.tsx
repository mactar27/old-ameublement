"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, CheckCircle2 } from "lucide-react";
import { formatFcfa } from "@/lib/pricing";

interface ReceiptItem {
  id: string;
  url: string;
}

interface OrderReceiptUploaderProps {
  orderNumber: string;
  depositExpectedFcfa: number;
  initialReceipts: ReceiptItem[];
}

export function OrderReceiptUploader({
  orderNumber,
  depositExpectedFcfa,
  initialReceipts,
}: OrderReceiptUploaderProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [receipts, setReceipts] = useState<ReceiptItem[]>(initialReceipts);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");
    setSuccess(false);

    try {
      const fd = new FormData();
      fd.append("file", file);

      const res = await fetch(`/api/orders/${orderNumber}/receipt`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Impossible d'envoyer le reçu.");
        setUploading(false);
        return;
      }

      if (data.receiptUrl) {
        setReceipts((prev) => [
          { id: String(Date.now()), url: data.receiptUrl },
          ...prev,
        ]);
      }
      setSuccess(true);
      router.refresh();
    } catch {
      setError("Erreur réseau. Veuillez réessayer.");
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  return (
    <div className="rounded-xl border border-[#E2D9CC] bg-white p-5 sm:p-6 space-y-4">
      <div className="space-y-1">
        <h2 className="font-editorial text-2xl text-[#1C1917]">
          Reçu de paiement
        </h2>
        <p className="text-xs sm:text-sm text-[#57534E]">
          Vous avez réglé l&apos;acompte de{" "}
          <strong className="text-[#1C1917]">
            {formatFcfa(depositExpectedFcfa)}
          </strong>{" "}
          ? Envoyez la capture d&apos;écran de votre reçu pour que notre équipe
          vous contacte rapidement.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 text-red-800 px-3.5 py-2.5 text-xs sm:text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 px-3.5 py-2.5 text-xs sm:text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>
            Reçu envoyé ! L&apos;administrateur l&apos;a bien reçu et va vous
            contacter par message.
          </span>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#4A3728] text-[#FAF7F2] px-6 py-3 text-sm font-medium hover:bg-[#1C1917] transition-colors disabled:opacity-50"
      >
        <Camera className="w-4 h-4" />
        {uploading
          ? "Envoi du reçu..."
          : receipts.length > 0
          ? "Envoyer un autre reçu"
          : "Capturer / Envoyer le reçu"}
      </button>

      {receipts.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-[#E2D9CC]">
          <p className="text-xs font-medium uppercase tracking-wider text-[#57534E]">
            Reçu transmis ({receipts.length})
          </p>
          <div className="flex flex-wrap gap-3">
            {receipts.map((r) => (
              <a
                key={r.id}
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block h-28 w-24 rounded-lg border border-[#E2D9CC] bg-[#FAF7F2] overflow-hidden hover:opacity-90"
              >
                <img
                  src={r.url}
                  alt="Capture du reçu de paiement"
                  className="h-full w-full object-cover"
                />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
