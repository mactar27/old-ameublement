import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { calculateOrderTotals, generateOrderNumber } from "@/lib/pricing";
import { createWaveCheckoutSession } from "@/lib/wave";
import { dispatchNotification } from "@/lib/notifications";

const createOrderSchema = z.object({
  idempotencyKey: z.string().min(8).max(100).optional(),
  customerName: z.string().min(2, "Le nom complet est requis."),
  customerPhone: z.string().min(7, "Le numéro de téléphone est requis."),
  deliveryAddress: z.string().min(4, "L'adresse de livraison est requise."),
  neighborhood: z.string().min(2, "Le quartier est requis."),
  city: z.string().min(2).default("Dakar"),
  instructions: z.string().max(1000).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(50),
        selectedColor: z.string().optional(),
        selectedFabric: z.string().optional(),
        customizationNotes: z.string().max(500).optional(),
      })
    )
    .min(1, "Veuillez sélectionner au moins un meuble."),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (data.idempotencyKey) {
      const existing = await prisma.order.findUnique({
        where: { idempotencyKey: data.idempotencyKey },
      });
      if (existing) {
        return NextResponse.json({
          orderNumber: existing.orderNumber,
          depositExpectedFcfa: existing.depositExpectedFcfa,
          totalFcfa: existing.totalFcfa,
          balanceRemainingFcfa: existing.balanceRemainingFcfa,
          waveConfigured: Boolean(existing.waveCheckoutId),
        });
      }
    }

    const productIds = data.items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
        isPublished: true,
        isAvailable: true,
      },
    });

    if (products.length !== new Set(productIds).size) {
      return NextResponse.json(
        { error: "Un ou plusieurs modèles ne sont plus disponibles." },
        { status: 400 }
      );
    }

    const productMap = new Map(products.map((p) => [p.id, p]));
    const pricedItems = data.items.map((item) => {
      const product = productMap.get(item.productId)!;
      return {
        product,
        quantity: item.quantity,
        selectedColor: item.selectedColor,
        selectedFabric: item.selectedFabric,
        customizationNotes: item.customizationNotes,
        lineTotalFcfa: product.priceFcfa * item.quantity,
      };
    });

    const defaultDeliveryFee = Number(process.env.DEFAULT_DELIVERY_FEE || "0") || 0;
    const totals = calculateOrderTotals(
      pricedItems.map((i) => ({
        unitPriceFcfa: i.product.priceFcfa,
        quantity: i.quantity,
      })),
      defaultDeliveryFee
    );

    const orderNumber = generateOrderNumber();

    const order = await prisma.order.create({
      data: {
        orderNumber,
        idempotencyKey: data.idempotencyKey,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        deliveryAddress: data.deliveryAddress,
        neighborhood: data.neighborhood,
        city: data.city,
        instructions: data.instructions,
        subtotalFcfa: totals.subtotalFcfa,
        deliveryFeeFcfa: totals.deliveryFeeFcfa,
        totalFcfa: totals.totalFcfa,
        depositExpectedFcfa: totals.depositExpectedFcfa,
        depositPaidFcfa: 0,
        balanceRemainingFcfa: totals.balanceRemainingFcfa,
        status: "AWAITING_PAYMENT",
        items: {
          create: pricedItems.map((i) => ({
            productId: i.product.id,
            productName: i.product.name,
            unitPriceFcfa: i.product.priceFcfa,
            quantity: i.quantity,
            selectedColor: i.selectedColor,
            selectedFabric: i.selectedFabric,
            customizationNotes: i.customizationNotes,
            lineTotalFcfa: i.lineTotalFcfa,
          })),
        },
      },
    });

    const siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : req.nextUrl.origin)
    ).replace(/\/+$/, "");
    const waveResult = await createWaveCheckoutSession({
      orderNumber: order.orderNumber,
      amountFcfa: order.depositExpectedFcfa,
      successUrl: `${siteUrl}/commande/${order.orderNumber}?retour=wave`,
      errorUrl: `${siteUrl}/commande/${order.orderNumber}?retour=echec`,
    });

    if (waveResult.checkoutId) {
      await prisma.order.update({
        where: { id: order.id },
        data: { waveCheckoutId: waveResult.checkoutId },
      });
    }

    await Promise.all([
      dispatchNotification({
        orderId: order.id,
        recipient: order.customerPhone,
        eventType: "ORDER_CREATED",
        message: `Commande ${order.orderNumber} enregistrée. Acompte de 50 % : ${order.depositExpectedFcfa} FCFA.`,
      }),
      dispatchNotification({
        orderId: order.id,
        recipient: "ADMIN",
        eventType: "ADMIN_NEW_ORDER",
        message: `Nouvelle commande ${order.orderNumber} de ${order.customerName} (${order.totalFcfa} FCFA).`,
      }),
    ]);

    return NextResponse.json(
      {
        orderNumber: order.orderNumber,
        totalFcfa: order.totalFcfa,
        depositExpectedFcfa: order.depositExpectedFcfa,
        balanceRemainingFcfa: order.balanceRemainingFcfa,
        waveConfigured: waveResult.configured,
        waveLaunchUrl: waveResult.waveLaunchUrl || null,
        waveError: waveResult.error || null,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/orders] Erreur:", err);
    return NextResponse.json(
      { error: "Erreur lors de la création de la commande." },
      { status: 500 }
    );
  }
}
