"use client";

import Link from "next/link";
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "./CartContext";
import { formatFcfa } from "@/lib/pricing";

export function CartDrawer() {
  const { items, isOpen, closeCart, updateQuantity, removeItem, subtotalFcfa } =
    useCart();

  if (!isOpen) return null;

  const depositFcfa = Math.round(subtotalFcfa * 0.5);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#1C1917]/50 backdrop-blur-[2px] transition-opacity"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside
        role="dialog"
        aria-label="Panier"
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF7F2] shadow-2xl border-l border-[#E2D9CC]"
      >
        <div className="flex items-center justify-between border-b border-[#E2D9CC] px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#4A3728]" />
            <h2 className="font-editorial text-2xl text-[#1C1917]">
              Votre panier
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="p-1.5 rounded-full text-[#57534E] hover:bg-[#EFE9DF] hover:text-[#1C1917] transition-colors"
            aria-label="Fermer le panier"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#EFE9DF] flex items-center justify-center text-[#4A3728]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="font-editorial text-xl text-[#1C1917]">
                  Votre panier est vide
                </p>
                <p className="text-xs text-[#57534E] max-w-xs">
                  Parcourez nos collections de salons, canapés et fauteuils
                  fabriqués à Dakar.
                </p>
              </div>
              <Link
                href="/collections"
                onClick={closeCart}
                className="inline-flex items-center gap-2 rounded-full bg-[#4A3728] text-[#FAF7F2] px-5 py-2.5 text-xs font-medium hover:bg-[#1C1917] transition-colors"
              >
                Découvrir nos collections
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="flex gap-3.5 rounded-xl border border-[#E2D9CC] bg-white p-3.5"
              >
                <Link
                  href={`/produits/${item.slug}`}
                  onClick={closeCart}
                  className="h-20 w-24 shrink-0 rounded-lg bg-[#F5EFE6] overflow-hidden flex items-center justify-center p-1.5"
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <span className="text-[10px] text-[#57534E]">Aperçu</span>
                  )}
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/produits/${item.slug}`}
                        onClick={closeCart}
                        className="font-editorial text-lg text-[#1C1917] hover:text-[#B85D3B] leading-tight block truncate"
                      >
                        {item.name}
                      </Link>
                      {(item.selectedColor || item.selectedFabric) && (
                        <p className="text-[11px] text-[#57534E] mt-0.5">
                          {[item.selectedColor, item.selectedFabric]
                            .filter(Boolean)
                            .join(" • ")}
                        </p>
                      )}
                      {item.customizationNotes && (
                        <p className="text-[11px] text-[#57534E] italic truncate">
                          {item.customizationNotes}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      className="text-[#57534E] hover:text-red-700 p-1"
                      aria-label={`Retirer ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center rounded-lg border border-[#E2D9CC] bg-[#FAF7F2]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        className="p-1.5 text-[#1C1917] hover:bg-[#EFE9DF] rounded-l-lg"
                        aria-label="Diminuer la quantité"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-medium text-[#1C1917]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        className="p-1.5 text-[#1C1917] hover:bg-[#EFE9DF] rounded-r-lg"
                        aria-label="Augmenter la quantité"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-sm font-semibold text-[#B85D3B]">
                      {formatFcfa(item.priceFcfa * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#E2D9CC] bg-white px-6 py-5 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#57534E]">
                <span>Sous-total</span>
                <span className="font-medium text-[#1C1917]">
                  {formatFcfa(subtotalFcfa)}
                </span>
              </div>
              <div className="flex justify-between text-[#B85D3B] font-semibold">
                <span>Acompte Wave (50 %)</span>
                <span>{formatFcfa(depositFcfa)}</span>
              </div>
              <p className="text-[11px] text-[#57534E]">
                Solde de 50 % réglé à la livraison.
              </p>
            </div>

            <Link
              href="/commander"
              onClick={closeCart}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#4A3728] text-[#FAF7F2] py-3.5 px-6 text-sm font-medium hover:bg-[#1C1917] transition-colors"
            >
              Finaliser la commande
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
