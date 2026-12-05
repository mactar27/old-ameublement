import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatFcfa } from "@/lib/pricing";
import { AdminNav } from "@/components/AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const orders = await prisma.order.findMany({
    select: {
      status: true,
      depositPaidFcfa: true,
      balanceRemainingFcfa: true,
    },
  });

  const totalOrders = orders.length;
  const awaitingPayment = orders.filter((o) => o.status === "AWAITING_PAYMENT").length;
  const paid = orders.filter((o) => o.status === "DEPOSIT_PAID").length;
  const inProduction = orders.filter((o) => o.status === "IN_PRODUCTION").length;
  const ready = orders.filter((o) => o.status === "READY").length;
  const delivered = orders.filter((o) => o.status === "DELIVERED").length;
  const totalDeposits = orders.reduce((acc, o) => acc + o.depositPaidFcfa, 0);
  const totalBalance = orders
    .filter((o) => o.status !== "CANCELLED")
    .reduce((acc, o) => acc + o.balanceRemainingFcfa, 0);

  const cards = [
    { label: "Total commandes", value: String(totalOrders) },
    { label: "En attente de paiement", value: String(awaitingPayment) },
    { label: "Acomptes payés", value: String(paid) },
    { label: "En fabrication", value: String(inProduction) },
    { label: "Prêtes", value: String(ready) },
    { label: "Livrées", value: String(delivered) },
    { label: "Acomptes encaissés", value: formatFcfa(totalDeposits) },
    { label: "Soldes restants", value: formatFcfa(totalBalance) },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      <AdminNav />
      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-10 space-y-8">
        <h1 className="font-editorial text-3xl text-[#1C1917]">
          Tableau de bord
        </h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {cards.map((c) => (
            <div
              key={c.label}
              className="border border-[#E2D9CC] bg-white p-5 space-y-1"
            >
              <p className="text-xs uppercase tracking-wider text-[#57534E]">
                {c.label}
              </p>
              <p className="text-2xl font-medium text-[#1C1917]">{c.value}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
