"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, Trash2 } from "lucide-react";
import { formatFcfa } from "@/lib/pricing";
import { useCart } from "./CartContext";

interface DirectCheckoutItem {
  productId: string;
  name: string;
  priceFcfa: number;
  imageUrl?: string | null;
  quantity: number;
  selectedColor?: string;
  selectedFabric?: string;
  customizationNotes?: string;
}

interface CheckoutFormProps {
  directItem?: DirectCheckoutItem;
  deliveryFeeFcfa: number;
}

export function CheckoutForm({ directItem, deliveryFeeFcfa }: CheckoutFormProps) {
  const router = useRouter();
  const { items: cartItems, hydrated, updateQuantity, removeItem, clearCart } =
    useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("Dakar");
  const [instructions, setInstructions] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isCartMode = !directItem;
  const activeItems = directItem
    ? [{ ...directItem, key: "direct-item" }]
    : cartItems;

  if (isCartMode && !hydrated) {
    return (
      <div className="rounded-xl border border-[#E2D9CC] bg-[#EFE9DF]/40 p-10 text-center text-sm text-[#57534E]">
        Chargement de votre panier...
      </div>
    );
  }

  if (activeItems.length === 0) {
    return (
      <div className="rounded-xl border border-[#E2D9CC] bg-[#EFE9DF]/40 p-10 text-center space-y-4">
        <p className="text-sm text-[#57534E]">
          Aucun modèle sélectionné dans votre panier pour le moment.
        </p>
        <Link
          href="/collections"
          className="inline-block rounded-full bg-[#4A3728] text-[#FAF7F2] px-6 py-3 text-sm hover:bg-[#1C1917] transition-colors"
        >
          Découvrir nos collections
        </Link>
      </div>
    );
  }

  const subtotal = activeItems.reduce(
    (sum, item) => sum + item.priceFcfa * item.quantity,
    0
  );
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
          items: activeItems.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            selectedColor: item.selectedColor,
            selectedFabric: item.selectedFabric,
            customizationNotes: item.customizationNotes,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Impossible d'enregistrer la commande.");
        setSubmitting(false);
        return;
      }

      if (isCartMode) {
        clearCart();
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
      <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-5">
        <h2 className="font-editorial text-2xl text-[#1C1917]">
          Informations de livraison
        </h2>

        {error && (
          <div className="rounded-lg border border-red-300 bg-red-50 text-red-800 px-4 py-3 text-sm">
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
            className="w-full rounded-lg border border-[#E2D9CC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A3728]"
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
            className="w-full rounded-lg border border-[#E2D9CC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A3728]"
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
            className="w-full rounded-lg border border-[#E2D9CC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A3728]"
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
              className="w-full rounded-lg border border-[#E2D9CC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A3728]"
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
              className="w-full rounded-lg border border-[#E2D9CC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A3728]"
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
            className="w-full rounded-lg border border-[#E2D9CC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A3728]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-[#1DC3FF] text-[#0A2540] py-4 px-6 text-sm font-semibold tracking-wide shadow-sm hover:bg-[#14B0EB] transition-colors disabled:opacity-50"
        >
          <img
            src="/images/wave.png"
            alt="Wave"
            className="w-6 h-6 rounded-md object-contain"
          />
          {submitting
            ? "Traitement en cours..."
            : `Payer l'acompte de ${formatFcfa(deposit)} avec Wave`}
        </button>
      </form>

      <aside className="lg:col-span-5">
        <div className="rounded-xl border border-[#E2D9CC] bg-[#EFE9DF]/50 p-6 sm:p-8 space-y-5">
          <h2 className="font-editorial text-2xl text-[#1C1917]">
            Récapitulatif ({activeItems.reduce((s, i) => s + i.quantity, 0)})
          </h2>

          <div className="space-y-4 border-b border-[#E2D9CC] pb-4">
            {activeItems.map((item) => {
              const itemKey = item.key;
              return (
                <div key={itemKey} className="space-y-1.5 text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-[#1C1917]">
                        {item.name} × {item.quantity}
                      </p>
                      {(item.selectedColor || item.selectedFabric) && (
                        <p className="text-xs text-[#57534E]">
                          {[item.selectedColor, item.selectedFabric]
                            .filter(Boolean)
                            .join(" • ")}
                        </p>
                      )}
                      {item.customizationNotes && (
                        <p className="text-xs text-[#57534E]">
                          Personnalisation : {item.customizationNotes}
                        </p>
                      )}
                    </div>
                    <span className="font-medium whitespace-nowrap">
                      {formatFcfa(item.priceFcfa * item.quantity)}
                    </span>
                  </div>

                  {isCartMode && (
                    <div className="flex items-center gap-3 pt-1">
                      <div className="inline-flex items-center rounded-md border border-[#E2D9CC] bg-white">
                        <button
                          type="button"
                          onClick={() => updateQuantity(itemKey, item.quantity - 1)}
                          className="p-1 text-[#1C1917] hover:bg-[#EFE9DF]"
                          aria-label="Diminuer la quantité"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 text-xs">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(itemKey, item.quantity + 1)}
                          className="p-1 text-[#1C1917] hover:bg-[#EFE9DF]"
                          aria-label="Augmenter la quantité"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(itemKey)}
                        className="text-xs text-[#57534E] hover:text-red-700 inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        Retirer
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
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
