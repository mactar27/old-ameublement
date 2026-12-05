"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatFcfa } from "@/lib/pricing";

interface ProductOrderFormProps {
  productId: string;
  productName: string;
  priceFcfa: number;
  colors: string[];
  fabrics: string[];
  customizable: boolean;
  isAvailable: boolean;
}

export function ProductOrderForm({
  productId,
  priceFcfa,
  colors,
  fabrics,
  customizable,
  isAvailable,
}: ProductOrderFormProps) {
  const router = useRouter();
  const [selectedColor, setSelectedColor] = useState(colors[0] || "");
  const [selectedFabric, setSelectedFabric] = useState(fabrics[0] || "");
  const [customizationNotes, setCustomizationNotes] = useState("");
  const [quantity, setQuantity] = useState(1);

  const handleOrder = () => {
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
                className={`px-4 py-2 text-xs border transition-colors ${
                  selectedColor === color
                    ? "bg-[#1C1917] text-[#FAF7F2] border-[#1C1917]"
                    : "border-[#E2D9CC] text-[#1C1917] hover:border-[#4A3728]"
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
                className={`px-4 py-2 text-xs border transition-colors ${
                  selectedFabric === fabric
                    ? "bg-[#1C1917] text-[#FAF7F2] border-[#1C1917]"
                    : "border-[#E2D9CC] text-[#1C1917] hover:border-[#4A3728]"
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
            className="w-full border border-[#E2D9CC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A3728]"
          />
        </div>
      )}

      <div className="flex items-center gap-4">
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
            className="w-20 border border-[#E2D9CC] bg-white px-3 py-2.5 text-sm text-center"
          />
        </div>

        <div className="flex-1 pt-5">
          <button
            type="button"
            disabled={!isAvailable}
            onClick={handleOrder}
            className="w-full bg-[#1C1917] text-[#FAF7F2] py-3.5 px-6 text-sm tracking-wide hover:bg-[#B85D3B] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAvailable ? "Commander" : "Momentanément indisponible"}
          </button>
        </div>
      </div>

      <p className="text-xs text-[#57534E]">
        Acompte de 50 % à la commande ({formatFcfa(Math.round(priceFcfa * quantity * 0.5))}),
        solde de 50 % à la livraison.
      </p>
    </div>
  );
}
