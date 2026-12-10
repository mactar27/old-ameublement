import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminNav } from "@/components/AdminNav";
import { AdminOrdersClient } from "@/components/AdminOrdersClient";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const orders = await prisma.order.findMany({
    include: {
      items: {
        include: {
          product: {
            select: {
              slug: true,
              images: { orderBy: { sortOrder: "asc" }, take: 1 },
            },
          },
        },
      },
      paymentEvents: {
        orderBy: { processedAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      <AdminNav />
      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-10 space-y-6">
        <h1 className="font-editorial text-3xl text-[#1C1917]">
          Gestion des commandes
        </h1>
        <AdminOrdersClient
          orders={orders.map((o) => ({
            id: o.id,
            orderNumber: o.orderNumber,
            customerName: o.customerName,
            customerPhone: o.customerPhone,
            deliveryAddress: o.deliveryAddress,
            neighborhood: o.neighborhood,
            city: o.city,
            instructions: o.instructions,
            totalFcfa: o.totalFcfa,
            depositExpectedFcfa: o.depositExpectedFcfa,
            depositPaidFcfa: o.depositPaidFcfa,
            balanceRemainingFcfa: o.balanceRemainingFcfa,
            wavePaymentRef: o.wavePaymentRef,
            balancePaidAt: o.balancePaidAt ? o.balancePaidAt.toISOString() : null,
            balancePaymentMethod: o.balancePaymentMethod,
            status: o.status,
            createdAt: o.createdAt.toISOString(),
            items: o.items.map((item) => ({
              id: item.id,
              productName: item.productName,
              quantity: item.quantity,
              unitPriceFcfa: item.unitPriceFcfa,
              lineTotalFcfa: item.lineTotalFcfa,
              selectedColor: item.selectedColor,
              selectedFabric: item.selectedFabric,
              customizationNotes: item.customizationNotes,
              imageUrl: item.product?.images[0]?.url || null,
            })),
            paymentEvents: o.paymentEvents.map((ev) => {
              const payload = ev.rawPayload as { receiptUrl?: string } | null;
              return {
                id: ev.id,
                eventType: ev.eventType,
                amountFcfa: ev.amountFcfa,
                status: ev.status,
                receiptUrl: payload?.receiptUrl || null,
                processedAt: ev.processedAt.toISOString(),
              };
            }),
          }))}
        />
      </main>
    </div>
  );
}
