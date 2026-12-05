"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatFcfa } from "@/lib/pricing";

interface CheckoutFormProps {
  product: {
    id: string;
    name: string;
    priceFcfa: number;
  };
  quantity: number;
  selectedColor?: string;
  selectedFabric?: string;
  customizationNotes?: string;
  deliveryFeeFcfa: number;
}

export function CheckoutForm({
  product,
  quantity,
  selectedColor,
  selectedFabric,
  customizationNotes,
  deliveryFeeFcfa,
}: CheckoutFormProps) {
  const router = useRouter();
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("Dakar");
  const [instructions, setInstructions] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const subtotal = product.priceFcfa * quantity;
  const total = subtotal + deliveryFeeFcfa;
  const deposit = Math.round(total * 0.5);
  const balance = total - deposit;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const idempotencyKey =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`;

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey,
          customerName,
          customerPhone,
          deliveryAddress,
          neighborhood,
          city,
          instructions: instructions || undefined,
          items: [
            {
              productId: product.id,
              quantity,
              selectedColor,
              selectedFabric,
              customizationNotes,
            },
          ],
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Impossible d'enregistrer la commande.");
        setSubmitting(false);
        return;
      }

      if (data.waveLaunchUrl) {
        window.location.href = data.waveLaunchUrl;
        return;
      }

      router.push(`/commande/${data.orderNumber}`);
    } catch {
      setError("Erreur réseau. Veuillez réessayer.");
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
      <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-5">
        <h2 className="font-editorial text-2xl text-[#1C1917]">
          Informations de livraison
        </h2>

        {error && (
          <div className="border border-red-300 bg-red-50 text-red-800 px-4 py-3 text-sm">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs uppercase tracking-wider text-[#57534E] mb-1.5">
            Nom complet *
          </label>
          <input
            required
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full border border-[#E2D9CC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A3728]"
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-[#57534E] mb-1.5">
            Numéro de téléphone *
          </label>
          <input
            required
            type="tel"
            placeholder="77 000 00 00"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            className="w-full border border-[#E2D9CC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A3728]"
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-[#57534E] mb-1.5">
            Adresse de livraison *
          </label>
          <input
            required
            type="text"
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
            className="w-full border border-[#E2D9CC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A3728]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#57534E] mb-1.5">
              Quartier *
            </label>
            <input
              required
              type="text"
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              className="w-full border border-[#E2D9CC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A3728]"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#57534E] mb-1.5">
              Ville *
            </label>
            <input
              required
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full border border-[#E2D9CC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A3728]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-[#57534E] mb-1.5">
            Instructions complémentaires (facultatif)
          </label>
          <textarea
            rows={3}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            className="w-full border border-[#E2D9CC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A3728]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-[#1C1917] text-[#FAF7F2] py-4 px-6 text-sm tracking-wide hover:bg-[#B85D3B] transition-colors disabled:opacity-50"
        >
          {submitting
            ? "Traitement en cours..."
            : `Payer l'acompte de ${formatFcfa(deposit)} avec Wave`}
        </button>
      </form>

      <aside className="lg:col-span-5">
        <div className="border border-[#E2D9CC] bg-[#EFE9DF]/50 p-6 sm:p-8 space-y-5">
          <h2 className="font-editorial text-2xl text-[#1C1917]">
            Récapitulatif
          </h2>

          <div className="space-y-2 text-sm border-b border-[#E2D9CC] pb-4">
            <div className="flex justify-between font-medium text-[#1C1917]">
              <span>
                {product.name} × {quantity}
              </span>
              <span>{formatFcfa(subtotal)}</span>
            </div>
            {selectedColor && (
              <p className="text-xs text-[#57534E]">Couleur : {selectedColor}</p>
            )}
            {selectedFabric && (
              <p className="text-xs text-[#57534E]">Tissu : {selectedFabric}</p>
            )}
            {customizationNotes && (
              <p className="text-xs text-[#57534E]">
                Personnalisation : {customizationNotes}
              </p>
            )}
            <p className="text-xs text-[#57534E]">
              Prix unitaire : {formatFcfa(product.priceFcfa)}
            </p>
          </div>

          <div className="space-y-2 text-sm">
            {deliveryFeeFcfa > 0 && (
              <div className="flex justify-between text-[#57534E]">
                <span>Frais de livraison</span>
                <span>{formatFcfa(deliveryFeeFcfa)}</span>
              </div>
            )}
            <div className="flex justify-between font-medium text-base text-[#1C1917]">
              <span>Montant total</span>
              <span>{formatFcfa(total)}</span>
            </div>
          </div>

          <div className="border-t border-[#E2D9CC] pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-[#B85D3B] font-semibold">
              <span>Acompte obligatoire (50 %)</span>
              <span>{formatFcfa(deposit)}</span>
            </div>
            <div className="flex justify-between text-[#57534E]">
              <span>Solde à la livraison (50 %)</span>
              <span>{formatFcfa(balance)}</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
