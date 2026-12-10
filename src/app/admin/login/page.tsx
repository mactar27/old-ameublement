"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Code incorrect.");
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Erreur réseau. Veuillez réessayer.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] px-5">
      <div className="w-full max-w-sm rounded-xl border border-[#E2D9CC] bg-white p-8 space-y-6 shadow-xs">
        <div className="flex items-start justify-between">
          <div>
            <p className="font-editorial text-3xl text-[#1C1917]">
              OLD Ameublement
            </p>
            <p className="text-xs uppercase tracking-widest text-[#57534E] mt-1">
              Accès Administration
            </p>
          </div>
          <span className="w-10 h-10 rounded-full bg-[#EFE9DF] text-[#4A3728] flex items-center justify-center">
            <Lock className="w-4 h-4" />
          </span>
        </div>

        {error && (
          <div className="rounded-lg border border-red-300 bg-red-50 text-red-800 px-4 py-2.5 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#57534E] mb-1.5">
              Code d&apos;accès
            </label>
            <input
              required
              autoFocus
              type="tel"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="one-time-code"
              maxLength={12}
              placeholder="••••••"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              style={{ WebkitTextSecurity: "disc" } as React.CSSProperties}
              className="w-full rounded-lg border border-[#E2D9CC] px-4 py-3 text-center text-xl tracking-[0.4em] focus:outline-none focus:border-[#4A3728]"
            />
          </div>

          <button
            type="submit"
            disabled={loading || code.length < 4}
            className="w-full rounded-full bg-[#4A3728] text-[#FAF7F2] py-3 text-sm font-medium hover:bg-[#1C1917] transition-colors disabled:opacity-50"
          >
            {loading ? "Vérification..." : "Entrer"}
          </button>
        </form>
      </div>
    </div>
  );
}
