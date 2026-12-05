import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyWaveWebhookSignature } from "@/lib/wave";
import { dispatchNotification } from "@/lib/notifications";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signatureHeader = req.headers.get("wave-signature");
  const webhookSecret = process.env.WAVE_WEBHOOK_SECRET;

  if (!verifyWaveWebhookSignature(rawBody, signatureHeader, webhookSecret)) {
    return NextResponse.json({ error: "Signature Wave invalide." }, { status: 401 });
  }

  let payload: {
    id?: string;
    type?: string;
    data?: {
      id?: string;
      client_reference?: string;
      amount?: string;
      payment_status?: string;
    };
  };

  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "JSON invalide." }, { status: 400 });
  }

  const eventId = payload.id;
  const eventType = payload.type || "unknown";
  const orderNumber = payload.data?.client_reference;
  const checkoutId = payload.data?.id;

  if (!eventId || !orderNumber) {
    return NextResponse.json({ error: "Événement incomplet." }, { status: 400 });
  }

  // Idempotence : ignorer si déjà traité
  const existingEvent = await prisma.paymentEvent.findUnique({
    where: { waveEventId: eventId },
  });
  if (existingEvent) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  const order = await prisma.order.findFirst({
    where: {
      OR: [
        { orderNumber },
        ...(checkoutId ? [{ waveCheckoutId: checkoutId }] : []),
      ],
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
  }

  const amountFcfa = Number(payload.data?.amount || "0") || 0;
  const isCompleted =
    eventType === "checkout.session.completed" &&
    payload.data?.payment_status === "succeeded";

  await prisma.$transaction(async (tx) => {
    await tx.paymentEvent.create({
      data: {
        orderId: order.id,
        waveEventId: eventId,
        eventType,
        amountFcfa,
        status: payload.data?.payment_status || eventType,
        rawPayload: payload as object,
      },
    });

    if (isCompleted && amountFcfa >= order.depositExpectedFcfa) {
      await tx.order.update({
        where: { id: order.id },
        data: {
          depositPaidFcfa: amountFcfa,
          wavePaymentRef: checkoutId || eventId,
          status: order.status === "AWAITING_PAYMENT" ? "DEPOSIT_PAID" : order.status,
        },
      });
    }
  });

  if (isCompleted && amountFcfa >= order.depositExpectedFcfa) {
    await dispatchNotification({
      orderId: order.id,
      recipient: order.customerPhone,
      eventType: "PAYMENT_CONFIRMED",
      message: `Acompte Wave reçu pour la commande ${order.orderNumber} (${amountFcfa} FCFA).`,
    });
  }

  return NextResponse.json({ received: true });
}
