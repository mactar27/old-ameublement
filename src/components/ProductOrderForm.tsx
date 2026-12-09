"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import { formatFcfa } from "@/lib/pricing";
import { useCart } from "./CartContext";

interface ProductOrderFormProps {
  productId: string;
  productSlug: string;
  productName: string;
  priceFcfa: number;
  imageUrl?: string | null;
  colors: string[];
  fabrics: string[];
  customizable: boolean;
  isAvailable: boolean;
}

export function ProductOrderForm({
  productId,
  productSlug,
  productName,
  priceFcfa,
  imageUrl,
  colors,
  fabrics,
  customizable,
  isAvailable,
}: ProductOrderFormProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const [selectedColor, setSelectedColor] = useState(colors[0] || "");
  const [selectedFabric, setSelectedFabric] = useState(fabrics[0] || "");
  const [customizationNotes, setCustomizationNotes] = useState("");
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = () => {
    addItem(
      {
        productId,
        slug: productSlug,
        name: productName,
        priceFcfa,
        imageUrl,
        quantity,
        selectedColor: selectedColor || undefined,
        selectedFabric: selectedFabric || undefined,
        customizationNotes: customizationNotes.trim() || undefined,
      },
      true
    );
  };

  const handleDirectOrder = () => {
    const params = new URLSearchParams({
      productId,
      qty: String(quantity),
    });
    if (selectedColor) params.set("color", selectedColor);
    if (selectedFabric) params.set("fabric", selectedFabric);
    if (customizationNotes.trim()) params.set("notes", customizationNotes.trim());
    router.push(`/commander?${params.toString()}`);
  };

  return (
    <div className="space-y-6 pt-4 border-t border-[#E2D9CC]">
      {colors.length > 0 && (
        <div>
          <label className="block text-xs uppercase tracking-wider text-[#57534E] mb-2">
            Couleur
          </label>
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setSelectedColor(color)}
                className={`px-4 py-2 text-xs rounded-lg border transition-colors ${
                  selectedColor === color
                    ? "bg-[#4A3728] text-[#FAF7F2] border-[#4A3728]"
                    : "border-[#E2D9CC] bg-white text-[#1C1917] hover:border-[#4A3728]"
                }`}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      )}

      {fabrics.length > 0 && (
        <div>
          <label className="block text-xs uppercase tracking-wider text-[#57534E] mb-2">
            Tissu
          </label>
          <div className="flex flex-wrap gap-2">
            {fabrics.map((fabric) => (
              <button
                key={fabric}
                type="button"
                onClick={() => setSelectedFabric(fabric)}
                className={`px-4 py-2 text-xs rounded-lg border transition-colors ${
                  selectedFabric === fabric
                    ? "bg-[#4A3728] text-[#FAF7F2] border-[#4A3728]"
                    : "border-[#E2D9CC] bg-white text-[#1C1917] hover:border-[#4A3728]"
                }`}
              >
                {fabric}
              </button>
            ))}
          </div>
        </div>
      )}

      {customizable && (
        <div>
          <label className="block text-xs uppercase tracking-wider text-[#57534E] mb-2">
            Personnalisation (facultatif)
          </label>
          <textarea
            rows={2}
            value={customizationNotes}
            onChange={(e) => setCustomizationNotes(e.target.value)}
            placeholder="Précisez vos souhaits (dimensions, agencement...)"
            className="w-full rounded-lg border border-[#E2D9CC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A3728]"
          />
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-end gap-3">
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#57534E] mb-1">
              Quantité
            </label>
            <input
              type="number"
              min={1}
              max={20}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
              className="w-20 rounded-lg border border-[#E2D9CC] bg-white px-3 py-2.5 text-sm text-center"
            />
          </div>

          <button
            type="button"
            disabled={!isAvailable}
            onClick={handleAddToCart}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#4A3728] text-[#FAF7F2] py-3 px-6 text-sm font-medium tracking-wide hover:bg-[#B85D3B] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShoppingCart className="w-4 h-4" />
            {isAvailable ? "Ajouter au panier" : "Momentanément indisponible"}
          </button>
        </div>

        {isAvailable && (
          <button
            type="button"
            onClick={handleDirectOrder}
            className="w-full rounded-full border border-[#4A3728] text-[#4A3728] py-3 px-6 text-sm font-medium hover:bg-[#EFE9DF] transition-colors"
          >
            Commander directement (acompte 50 %)
          </button>
        )}
      </div>

      <p className="text-xs text-[#57534E]">
        Acompte de 50 % à la commande ({formatFcfa(Math.round(priceFcfa * quantity * 0.5))}),
        solde de 50 % à la livraison.
      </p>
    </div>
  );
}
