"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ShoppingCart } from "lucide-react";
import { formatFcfa } from "@/lib/pricing";
import { isVideoUrl } from "@/lib/media";
import { useCart } from "./CartContext";

export interface ProductCardProps {
  id: string;
  slug: string;
  name: string;
  priceFcfa: number;
  categoryName: string;
  imageUrl?: string | null;
  isAvailable: boolean;
}

export function ProductCard({
  id,
  slug,
  name,
  priceFcfa,
  categoryName,
  imageUrl,
  isAvailable,
}: ProductCardProps) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAvailable) return;
    addItem(
      {
        productId: id,
        slug,
        name,
        priceFcfa,
        imageUrl,
        quantity: 1,
      },
      true
    );
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <div className="group flex flex-col rounded-xl border border-[#E2D9CC] bg-white overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 active:scale-[0.99]">
      <Link href={`/produits/${slug}`} className="block">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FAEDDD]/55">
          {imageUrl ? (
            isVideoUrl(imageUrl) ? (
              <video
                src={imageUrl}
                muted
                playsInline
                preload="metadata"
                className="h-full w-full object-cover"
              />
            ) : (
              <img
                src={imageUrl}
                alt={name}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
              />
            )
          ) : (
            <div className="h-full w-full flex items-center justify-center p-4 text-center text-[11px] uppercase tracking-widest text-[#57534E]">
              Photographie à ajouter
            </div>
          )}
          {!isAvailable && (
            <span className="absolute top-2.5 left-2.5 rounded-full bg-[#1C1917] text-[#FAF7F2] text-[10px] sm:text-xs px-2.5 py-0.5">
              Sur commande
            </span>
          )}
        </div>
      </Link>

      <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-2.5">
        <Link href={`/produits/${slug}`} className="block">
          <p className="text-[10px] uppercase tracking-wider text-[#57534E] truncate">
            {categoryName}
          </p>
          <h3 className="font-editorial text-base sm:text-xl font-medium text-[#1C1917] mt-0.5 group-hover:text-[#B85D3B] transition-colors truncate">
            {name}
          </h3>
        </Link>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <p className="text-xs sm:text-base font-semibold text-[#B85D3B] whitespace-nowrap">
            {formatFcfa(priceFcfa)}
          </p>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={!isAvailable}
            title={
              isAvailable
                ? `Ajouter ${name} au panier`
                : "Modèle momentanément indisponible"
            }
            aria-label={`Ajouter ${name} au panier`}
            className="inline-flex h-8 w-10 sm:h-9 sm:w-11 shrink-0 items-center justify-center rounded-lg bg-[#4A3728] text-[#FAF7F2] hover:bg-[#B85D3B] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {justAdded ? (
              <Check className="w-4 h-4" />
            ) : (
              <ShoppingCart className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
