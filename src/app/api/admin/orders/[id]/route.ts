import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { dispatchNotification } from "@/lib/notifications";
import { ORDER_STATUS_LABELS } from "@/lib/order-status";

const updateOrderSchema = z.object({
  status: z
    .enum([
      "AWAITING_PAYMENT",
      "DEPOSIT_PAID",
      "CONFIRMED",
      "IN_PRODUCTION",
      "READY",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "CANCELLED",
    ])
    .optional(),
  recordDepositPayment: z.boolean().optional(),
  recordBalancePayment: z.boolean().optional(),
  balancePaymentMethod: z.string().min(2).optional(),
  balancePaidAt: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const parsed = updateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Données invalides." }, { status: 400 });
  }

  const existing = await prisma.order.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.status) {
    updateData.status = parsed.data.status;
  }

  if (parsed.data.recordDepositPayment) {
    updateData.depositPaidFcfa = existing.depositExpectedFcfa;
    if (existing.status === "AWAITING_PAYMENT" && !parsed.data.status) {
      updateData.status = "DEPOSIT_PAID";
    }
  }

  if (parsed.data.recordBalancePayment) {
    updateData.balanceRemainingFcfa = 0;
    updateData.balancePaidAt = parsed.data.balancePaidAt
      ? new Date(parsed.data.balancePaidAt)
      : new Date();
    updateData.balancePaymentMethod =
      parsed.data.balancePaymentMethod || "Espèces à la livraison";
  }

  const updated = await prisma.order.update({
    where: { id },
    data: updateData,
    include: { items: true },
  });

  if (parsed.data.status && parsed.data.status !== existing.status) {
    await dispatchNotification({
      orderId: updated.id,
      recipient: updated.customerPhone,
      eventType: "STATUS_CHANGED",
      message: `Votre commande ${updated.orderNumber} est désormais : ${ORDER_STATUS_LABELS[updated.status]}.`,
    });
  }

  return NextResponse.json({ order: updated });
}
