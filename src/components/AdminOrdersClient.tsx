"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, MapPin, MessageCircle, Phone, Receipt, User } from "lucide-react";
import { formatFcfa } from "@/lib/pricing";
import { ORDER_STATUS_LABELS, ORDER_STATUS_LIST } from "@/lib/order-status";
import { isVideoUrl } from "@/lib/media";
import type { OrderStatus } from "@prisma/client";

interface OrderItemRow {
  id: string;
  productName: string;
  quantity: number;
  unitPriceFcfa: number;
  lineTotalFcfa: number;
  selectedColor: string | null;
  selectedFabric: string | null;
  customizationNotes: string | null;
  imageUrl: string | null;
}

interface PaymentEventRow {
  id: string;
  eventType: string;
  amountFcfa: number;
  status: string;
  receiptUrl: string | null;
  processedAt: string;
}

function formatWhatsAppNumber(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.startsWith("221")) return digits;
  if (digits.startsWith("00221")) return digits.slice(2);
  if (digits.length === 9) return `221${digits}`;
  return digits;
}

interface OrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  neighborhood: string;
  city: string;
  instructions: string | null;
  totalFcfa: number;
  depositExpectedFcfa: number;
  depositPaidFcfa: number;
  balanceRemainingFcfa: number;
  wavePaymentRef: string | null;
  balancePaidAt: string | null;
  balancePaymentMethod: string | null;
  status: OrderStatus;
  createdAt: string;
  items: OrderItemRow[];
  paymentEvents: PaymentEventRow[];
}

export function AdminOrdersClient({ orders }: { orders: OrderRow[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.neighborhood.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  const updateStatus = async (id: string, status: OrderStatus) => {
    setBusyId(id);
    setError("");
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Erreur lors de la mise à jour du statut.");
      } else {
        router.refresh();
      }
    } catch {
      setError("Erreur réseau.");
    } finally {
      setBusyId(null);
    }
  };

  const validateDeposit = async (id: string) => {
    setBusyId(id);
    setError("");
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recordDepositPayment: true }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Erreur lors de la validation de l'acompte.");
      } else {
        router.refresh();
      }
    } catch {
      setError("Erreur réseau.");
    } finally {
      setBusyId(null);
    }
  };

  const recordBalance = async (id: string) => {
    setBusyId(id);
    setError("");
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recordBalancePayment: true,
          balancePaymentMethod: "Espèces à la livraison",
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Erreur lors de l'enregistrement du solde.");
      } else {
        router.refresh();
      }
    } catch {
      setError("Erreur réseau.");
    } finally {
      setBusyId(null);
    }
  };

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 text-red-800 px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {/* Filtres */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par numéro, nom, téléphone ou quartier..."
          className="flex-1 max-w-md rounded-lg border border-[#E2D9CC] bg-white px-4 py-2 text-sm focus:outline-none focus:border-[#4A3728]"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-[#E2D9CC] bg-white px-3.5 py-2 text-sm focus:outline-none focus:border-[#4A3728]"
        >
          <option value="ALL">Tous les statuts ({orders.length})</option>
          {ORDER_STATUS_LIST.map((st) => (
            <option key={st} value={st}>
              {ORDER_STATUS_LABELS[st]}
            </option>
          ))}
        </select>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="rounded-xl border border-[#E2D9CC] bg-white p-10 text-center text-sm text-[#57534E]">
          Aucune commande trouvée.
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((o) => (
            <div
              key={o.id}
              className="rounded-xl border border-[#E2D9CC] bg-white p-5 sm:p-6 space-y-5"
            >
              {/* En-tête commande */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2D9CC] pb-4">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-editorial text-2xl text-[#1C1917]">
                      {o.orderNumber}
                    </span>
                    <span className="text-xs text-[#57534E]">
                      {formatDate(o.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={o.status}
                    disabled={busyId === o.id}
                    onChange={(e) =>
                      updateStatus(o.id, e.target.value as OrderStatus)
                    }
                    className="rounded-lg border border-[#E2D9CC] px-3 py-1.5 text-xs bg-white font-medium text-[#1C1917]"
                  >
                    {ORDER_STATUS_LIST.map((st) => (
                      <option key={st} value={st}>
                        {ORDER_STATUS_LABELS[st]}
                      </option>
                    ))}
                  </select>

                  {o.balanceRemainingFcfa > 0 ? (
                    <button
                      type="button"
                      disabled={busyId === o.id}
                      onClick={() => recordBalance(o.id)}
                      className="rounded-full bg-[#4A3728] text-[#FAF7F2] px-4 py-1.5 text-xs font-medium hover:bg-[#1C1917] transition-colors disabled:opacity-50"
                    >
                      Encaisser solde ({formatFcfa(o.balanceRemainingFcfa)})
                    </button>
                  ) : (
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-1 text-xs font-medium">
                      Soldée
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Infos client */}
                <div className="lg:col-span-4 space-y-2.5 text-sm bg-[#FAF7F2] rounded-lg p-4 border border-[#E2D9CC]">
                  <p className="text-xs uppercase tracking-wider text-[#57534E] font-medium">
                    Client &amp; Livraison
                  </p>
                  <div className="flex items-center gap-2 text-[#1C1917] font-medium">
                    <User className="w-4 h-4 text-[#4A3728] shrink-0" />
                    <span>{o.customerName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#1C1917]">
                    <Phone className="w-4 h-4 text-[#4A3728] shrink-0" />
                    <a
                      href={`tel:${o.customerPhone}`}
                      className="hover:text-[#B85D3B] underline underline-offset-2"
                    >
                      {o.customerPhone}
                    </a>
                  </div>
                  <div className="flex items-start gap-2 text-[#57534E]">
                    <MapPin className="w-4 h-4 text-[#4A3728] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[#1C1917]">{o.deliveryAddress}</p>
                      <p className="text-xs">
                        {o.neighborhood}, {o.city}
                      </p>
                    </div>
                  </div>
                  {o.instructions && (
                    <p className="text-xs text-[#57534E] pt-1 border-t border-[#E2D9CC]">
                      <strong>Note :</strong> {o.instructions}
                    </p>
                  )}

                  <div className="pt-2 border-t border-[#E2D9CC] flex flex-wrap gap-2">
                    <a
                      href={`https://wa.me/${formatWhatsAppNumber(
                        o.customerPhone
                      )}?text=${encodeURIComponent(
                        `Bonjour ${o.customerName}, nous vous contactons au sujet de votre commande ${o.orderNumber} chez OLD Ameublement.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 text-white px-3.5 py-1.5 text-xs font-medium hover:bg-emerald-800 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Contacter par WhatsApp
                    </a>
                    <a
                      href={`sms:${o.customerPhone}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#4A3728] bg-white text-[#4A3728] px-3.5 py-1.5 text-xs font-medium hover:bg-[#EFE9DF] transition-colors"
                    >
                      SMS
                    </a>
                  </div>
                </div>

                {/* Meubles commandés avec image */}
                <div className="lg:col-span-5 space-y-3">
                  <p className="text-xs uppercase tracking-wider text-[#57534E] font-medium">
                    Modèles choisis ({o.items.length})
                  </p>
                  <div className="space-y-2.5">
                    {o.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex gap-3 items-center rounded-lg border border-[#E2D9CC] p-2.5 bg-white"
                      >
                        <div className="h-16 w-20 shrink-0 rounded-md bg-[#FAEDDD]/55 overflow-hidden flex items-center justify-center">
                          {item.imageUrl ? (
                            isVideoUrl(item.imageUrl) ? (
                              <video
                                src={item.imageUrl}
                                muted
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <img
                                src={item.imageUrl}
                                alt={item.productName}
                                className="h-full w-full object-contain p-1"
                              />
                            )
                          ) : (
                            <span className="text-[10px] text-[#57534E]">
                              Sans image
                            </span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0 text-sm">
                          <p className="font-medium text-[#1C1917] truncate">
                            {item.productName} × {item.quantity}
                          </p>
                          {(item.selectedColor || item.selectedFabric) && (
                            <p className="text-xs text-[#57534E]">
                              {[item.selectedColor, item.selectedFabric]
                                .filter(Boolean)
                                .join(" • ")}
                            </p>
                          )}
                          {item.customizationNotes && (
                            <p className="text-xs text-[#B85D3B]">
                              Personnalisation : {item.customizationNotes}
                            </p>
                          )}
                          <p className="text-xs font-medium text-[#4A3728] mt-0.5">
                            {formatFcfa(item.lineTotalFcfa)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Montants & Paiements */}
                <div className="lg:col-span-3 space-y-2 text-sm bg-[#FAF7F2] rounded-lg p-4 border border-[#E2D9CC]">
                  <p className="text-xs uppercase tracking-wider text-[#57534E] font-medium">
                    Paiements
                  </p>
                  <div className="flex justify-between">
                    <span className="text-[#57534E]">Total</span>
                    <span className="font-semibold text-[#1C1917]">
                      {formatFcfa(o.totalFcfa)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#57534E]">Acompte payé</span>
                    <span className="font-medium text-[#4A3728]">
                      {formatFcfa(o.depositPaidFcfa)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#57534E]">Solde restant</span>
                    <span className="font-medium text-[#B85D3B]">
                      {formatFcfa(o.balanceRemainingFcfa)}
                    </span>
                  </div>
                  {o.balancePaidAt && (
                    <p className="text-[11px] text-emerald-800 pt-1 border-t border-[#E2D9CC]">
                      Solde réglé le {formatDate(o.balancePaidAt)} (
                      {o.balancePaymentMethod || "Espèces"})
                    </p>
                  )}
                  {o.paymentEvents.length > 0 && (
                    <div className="pt-2 border-t border-[#E2D9CC] space-y-2">
                      <p className="text-[11px] font-medium text-[#57534E]">
                        Reçus &amp; Paiements :
                      </p>
                      {o.paymentEvents.map((ev) => (
                        <div key={ev.id} className="space-y-1.5">
                          <p className="text-[11px] text-[#57534E]">
                            {ev.eventType === "RECEIPT_UPLOADED"
                              ? "Capture reçu envoyée"
                              : formatFcfa(ev.amountFcfa)}{" "}
                            ({formatDate(ev.processedAt)})
                          </p>
                          {ev.receiptUrl && (
                            <a
                              href={ev.receiptUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 rounded-lg border border-[#E2D9CC] bg-white p-1.5 hover:border-[#4A3728]"
                            >
                              <img
                                src={ev.receiptUrl}
                                alt="Reçu client"
                                className="h-14 w-14 rounded object-cover"
                              />
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#4A3728] pr-1">
                                <Receipt className="w-3.5 h-3.5" />
                                Voir le reçu
                              </span>
                            </a>
                          )}
                        </div>
                      ))}
                      {o.depositPaidFcfa === 0 && (
                        <button
                          type="button"
                          disabled={busyId === o.id}
                          onClick={() => validateDeposit(o.id)}
                          className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-emerald-700 text-white px-3 py-1.5 text-xs font-medium hover:bg-emerald-800 transition-colors disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Valider l&apos;acompte ({formatFcfa(o.depositExpectedFcfa)})
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
