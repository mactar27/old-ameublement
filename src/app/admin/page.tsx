import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatFcfa } from "@/lib/pricing";
import { AdminNav } from "@/components/AdminNav";

export const dynamic = "force-dynamic";

interface PaymentHistoryRow {
  id: string;
  date: Date;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  label: string;
  method: string;
  amountFcfa: number;
  status: string;
}

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfYear = new Date(now.getFullYear(), 0, 1);

  const monthLabel = new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    year: "numeric",
  }).format(now);

  const [orders, paymentEvents] = await Promise.all([
    prisma.order.findMany({
      select: {
        id: true,
        orderNumber: true,
        customerName: true,
        customerPhone: true,
        status: true,
        totalFcfa: true,
        depositPaidFcfa: true,
        balanceRemainingFcfa: true,
        balancePaidAt: true,
        balancePaymentMethod: true,
        wavePaymentRef: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.paymentEvent.findMany({
      include: {
        order: {
          select: {
            orderNumber: true,
            customerName: true,
            customerPhone: true,
          },
        },
      },
      orderBy: { processedAt: "desc" },
      take: 30,
    }),
  ]);

  const activeOrders = orders.filter((o) => o.status !== "CANCELLED");
  const monthOrders = activeOrders.filter((o) => o.createdAt >= startOfMonth);
  const yearOrders = activeOrders.filter((o) => o.createdAt >= startOfYear);

  const sumTotals = (list: typeof activeOrders) => ({
    count: list.length,
    revenue: list.reduce((acc, o) => acc + o.totalFcfa, 0),
    deposits: list.reduce((acc, o) => acc + o.depositPaidFcfa, 0),
    balance: list.reduce((acc, o) => acc + o.balanceRemainingFcfa, 0),
    collected: list.reduce(
      (acc, o) => acc + (o.totalFcfa - o.balanceRemainingFcfa),
      0
    ),
  });

  const monthStats = sumTotals(monthOrders);
  const yearStats = sumTotals(yearOrders);

  const statusCards = [
    { label: "Total commandes", value: String(orders.length) },
    {
      label: "En attente de paiement",
      value: String(orders.filter((o) => o.status === "AWAITING_PAYMENT").length),
    },
    {
      label: "Acomptes payés",
      value: String(orders.filter((o) => o.status === "DEPOSIT_PAID").length),
    },
    {
      label: "En fabrication",
      value: String(orders.filter((o) => o.status === "IN_PRODUCTION").length),
    },
    {
      label: "Prêtes",
      value: String(orders.filter((o) => o.status === "READY").length),
    },
    {
      label: "Livrées",
      value: String(orders.filter((o) => o.status === "DELIVERED").length),
    },
  ];

  // Construire l'historique unifié des paiements (Wave + soldes encaissés)
  const historyRows: PaymentHistoryRow[] = [];

  for (const ev of paymentEvents) {
    const isReceipt = ev.eventType === "RECEIPT_UPLOADED";
    historyRows.push({
      id: `wave-${ev.id}`,
      date: ev.processedAt,
      orderNumber: ev.order.orderNumber,
      customerName: ev.order.customerName,
      customerPhone: ev.order.customerPhone,
      label: isReceipt ? "Reçu envoyé par le client" : "Acompte Wave",
      method: isReceipt ? "Capture client" : ev.eventType,
      amountFcfa: ev.amountFcfa,
      status: ev.status === "pending_review" ? "À vérifier" : ev.status,
    });
  }

  for (const ord of orders) {
    if (ord.balancePaidAt) {
      const balancePaidAmount = Math.max(0, ord.totalFcfa - ord.depositPaidFcfa);
      historyRows.push({
        id: `bal-${ord.id}`,
        date: ord.balancePaidAt,
        orderNumber: ord.orderNumber,
        customerName: ord.customerName,
        customerPhone: ord.customerPhone,
        label: "Solde à la livraison",
        method: ord.balancePaymentMethod || "Espèces",
        amountFcfa: balancePaidAmount,
        status: "succeeded",
      });
    }
  }

  historyRows.sort((a, b) => b.date.getTime() - a.date.getTime());

  const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      <AdminNav />
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-editorial text-3xl text-[#1C1917]">
            Tableau de bord
          </h1>
        </div>

        {/* Bilan mensuel et annuel */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-xl border border-[#E2D9CC] bg-white p-5 sm:p-6 space-y-4">
            <div className="flex items-baseline justify-between border-b border-[#E2D9CC] pb-3">
              <h2 className="font-editorial text-2xl text-[#1C1917]">
                Bilan du mois
              </h2>
              <span className="text-xs font-medium uppercase tracking-wider text-[#B85D3B] capitalize">
                {monthLabel}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-lg bg-[#FAF7F2] p-3.5 border border-[#E2D9CC]/70">
                <p className="text-[11px] uppercase tracking-wider text-[#57534E]">
                  Ventes totales
                </p>
                <p className="text-lg sm:text-xl font-semibold text-[#1C1917] mt-1">
                  {formatFcfa(monthStats.revenue)}
                </p>
                <p className="text-xs text-[#57534E] mt-0.5">
                  {monthStats.count} commande{monthStats.count > 1 ? "s" : ""}
                </p>
              </div>
              <div className="rounded-lg bg-[#FAF7F2] p-3.5 border border-[#E2D9CC]/70">
                <p className="text-[11px] uppercase tracking-wider text-[#57534E]">
                  Encaissé
                </p>
                <p className="text-lg sm:text-xl font-semibold text-[#4A3728] mt-1">
                  {formatFcfa(monthStats.collected)}
                </p>
                <p className="text-xs text-[#B85D3B] mt-0.5">
                  Reste : {formatFcfa(monthStats.balance)}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#E2D9CC] bg-white p-5 sm:p-6 space-y-4">
            <div className="flex items-baseline justify-between border-b border-[#E2D9CC] pb-3">
              <h2 className="font-editorial text-2xl text-[#1C1917]">
                Bilan de l&apos;année
              </h2>
              <span className="text-xs font-medium uppercase tracking-wider text-[#B85D3B]">
                {now.getFullYear()}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-lg bg-[#FAF7F2] p-3.5 border border-[#E2D9CC]/70">
                <p className="text-[11px] uppercase tracking-wider text-[#57534E]">
                  Ventes totales
                </p>
                <p className="text-lg sm:text-xl font-semibold text-[#1C1917] mt-1">
                  {formatFcfa(yearStats.revenue)}
                </p>
                <p className="text-xs text-[#57534E] mt-0.5">
                  {yearStats.count} commande{yearStats.count > 1 ? "s" : ""}
                </p>
              </div>
              <div className="rounded-lg bg-[#FAF7F2] p-3.5 border border-[#E2D9CC]/70">
                <p className="text-[11px] uppercase tracking-wider text-[#57534E]">
                  Encaissé
                </p>
                <p className="text-lg sm:text-xl font-semibold text-[#4A3728] mt-1">
                  {formatFcfa(yearStats.collected)}
                </p>
                <p className="text-xs text-[#B85D3B] mt-0.5">
                  Reste : {formatFcfa(yearStats.balance)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Statuts des commandes */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {statusCards.map((c) => (
            <div
              key={c.label}
              className="rounded-xl border border-[#E2D9CC] bg-white p-4 space-y-1"
            >
              <p className="text-[11px] uppercase tracking-wider text-[#57534E]">
                {c.label}
              </p>
              <p className="text-2xl font-medium text-[#1C1917]">{c.value}</p>
            </div>
          ))}
        </section>

        {/* Historique des paiements */}
        <section className="space-y-4">
          <h2 className="font-editorial text-2xl text-[#1C1917]">
            Historique des paiements
          </h2>

          {historyRows.length === 0 ? (
            <div className="rounded-xl border border-[#E2D9CC] bg-white p-8 text-center text-sm text-[#57534E]">
              Aucun paiement enregistré pour le moment.
            </div>
          ) : (
            <div className="rounded-xl border border-[#E2D9CC] bg-white overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="border-b border-[#E2D9CC] text-xs uppercase text-[#57534E]">
                  <tr>
                    <th className="p-4">Date</th>
                    <th className="p-4">Commande</th>
                    <th className="p-4">Client</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Montant</th>
                    <th className="p-4">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2D9CC]">
                  {historyRows.slice(0, 30).map((row) => (
                    <tr key={row.id}>
                      <td className="p-4 text-xs text-[#57534E] whitespace-nowrap">
                        {dateFormatter.format(row.date)}
                      </td>
                      <td className="p-4 font-medium text-[#1C1917]">
                        {row.orderNumber}
                      </td>
                      <td className="p-4">
                        <p className="text-[#1C1917]">{row.customerName}</p>
                        <p className="text-xs text-[#57534E]">{row.customerPhone}</p>
                      </td>
                      <td className="p-4">
                        <p className="text-[#1C1917]">{row.label}</p>
                        <p className="text-xs text-[#57534E]">{row.method}</p>
                      </td>
                      <td className="p-4 font-semibold text-[#4A3728] whitespace-nowrap">
                        {formatFcfa(row.amountFcfa)}
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs ${
                            row.status === "succeeded"
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                              : "bg-[#EFE9DF] text-[#4A3728]"
                          }`}
                        >
                          {row.status === "succeeded" ? "Confirmé" : row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
