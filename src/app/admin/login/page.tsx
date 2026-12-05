"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Connexion refusée.");
      setLoading(false);
      return;
    }

    router.push("/admin");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] px-5">
      <div className="w-full max-w-md border border-[#E2D9CC] bg-white p-8 space-y-6">
        <div>
          <p className="font-editorial text-3xl text-[#1C1917]">
            OLD Ameublement
          </p>
          <p className="text-xs uppercase tracking-widest text-[#57534E] mt-1">
            Espace Administration
          </p>
        </div>

        {error && (
          <div className="border border-red-300 bg-red-50 text-red-800 px-4 py-2.5 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#57534E] mb-1">
              Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-[#E2D9CC] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A3728]"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-[#57534E] mb-1">
              Mot de passe
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-[#E2D9CC] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A3728]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1C1917] text-[#FAF7F2] py-3 text-sm hover:bg-[#4A3728] transition-colors disabled:opacity-50"
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>
      </div>
    </div>
  );
}
