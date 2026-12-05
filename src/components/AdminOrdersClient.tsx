"use client";

import { useRouter } from "next/navigation";
import { formatFcfa } from "@/lib/pricing";
import { ORDER_STATUS_LABELS, ORDER_STATUS_LIST } from "@/lib/order-status";
import type { OrderStatus } from "@prisma/client";

interface OrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  neighborhood: string;
  city: string;
  totalFcfa: number;
  depositExpectedFcfa: number;
  depositPaidFcfa: number;
  balanceRemainingFcfa: number;
  wavePaymentRef: string | null;
  status: OrderStatus;
  createdAt: string;
}

export function AdminOrdersClient({ orders }: { orders: OrderRow[] }) {
  const router = useRouter();

  const updateStatus = async (id: string, status: OrderStatus) => {
    await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  };

  const recordBalance = async (id: string) => {
    await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recordBalancePayment: true,
        balancePaymentMethod: "Espèces à la livraison",
      }),
    });
    router.refresh();
  };

  return (
    <div className="border border-[#E2D9CC] bg-white overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="border-b border-[#E2D9CC] text-xs uppercase text-[#57534E]">
          <tr>
            <th className="p-4">Commande</th>
            <th className="p-4">Client</th>
            <th className="p-4">Total</th>
            <th className="p-4">Acompte payé</th>
            <th className="p-4">Solde restant</th>
            <th className="p-4">Statut</th>
            <th className="p-4 text-right">Solde</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E2D9CC]">
          {orders.map((o) => (
            <tr key={o.id}>
              <td className="p-4 font-medium">{o.orderNumber}</td>
              <td className="p-4">
                <p>{o.customerName}</p>
                <p className="text-xs text-[#57534E]">
                  {o.customerPhone} — {o.neighborhood}, {o.city}
                </p>
              </td>
              <td className="p-4">{formatFcfa(o.totalFcfa)}</td>
              <td className="p-4">{formatFcfa(o.depositPaidFcfa)}</td>
              <td className="p-4">{formatFcfa(o.balanceRemainingFcfa)}</td>
              <td className="p-4">
                <select
                  value={o.status}
                  onChange={(e) =>
                    updateStatus(o.id, e.target.value as OrderStatus)
                  }
                  className="border border-[#E2D9CC] px-2 py-1 text-xs bg-white"
                >
                  {ORDER_STATUS_LIST.map((st) => (
                    <option key={st} value={st}>
                      {ORDER_STATUS_LABELS[st]}
                    </option>
                  ))}
                </select>
              </td>
              <td className="p-4 text-right">
                {o.balanceRemainingFcfa > 0 ? (
                  <button
                    type="button"
                    onClick={() => recordBalance(o.id)}
                    className="text-xs text-[#4A3728] hover:underline"
                  >
                    Encaisser solde
                  </button>
                ) : (
                  <span className="text-xs text-[#57534E]">Soldée</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
