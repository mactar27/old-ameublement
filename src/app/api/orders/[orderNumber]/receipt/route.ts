import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { dispatchNotification } from "@/lib/notifications";

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const MAX_RECEIPT_SIZE = 10 * 1024 * 1024; // 10 Mo

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await context.params;
    const order = await prisma.order.findUnique({
      where: { orderNumber },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Commande introuvable." },
        { status: 404 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Veuillez sélectionner une capture d'écran du reçu." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_IMAGE_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Format non supporté (JPG, PNG ou WebP uniquement)." },
        { status: 400 }
      );
    }

    if (file.size > MAX_RECEIPT_SIZE) {
      return NextResponse.json(
        { error: "Image trop volumineuse (max 10 Mo)." },
        { status: 400 }
      );
    }

    const filename = `${order.orderNumber}-${Date.now()}-${crypto
      .randomBytes(4)
      .toString("hex")}.${ext}`;

    let receiptUrl: string;

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`receipts/${filename}`, file, {
        access: "public",
      });
      receiptUrl = blob.url;
    } else if (process.env.VERCEL) {
      return NextResponse.json(
        { error: "Stockage Vercel Blob non configuré." },
        { status: 500 }
      );
    } else {
      const uploadDir = path.join(process.cwd(), "public", "uploads", "receipts");
      await mkdir(uploadDir, { recursive: true });
      const buffer = Buffer.from(await file.arrayBuffer());
      await writeFile(path.join(uploadDir, filename), buffer);
      receiptUrl = `/uploads/receipts/${filename}`;
    }

    await prisma.paymentEvent.create({
      data: {
        orderId: order.id,
        waveEventId: `receipt-${order.orderNumber}-${Date.now()}-${crypto
          .randomBytes(2)
          .toString("hex")}`,
        eventType: "RECEIPT_UPLOADED",
        amountFcfa: order.depositExpectedFcfa,
        status: "pending_review",
        rawPayload: { receiptUrl },
      },
    });

    await dispatchNotification({
      orderId: order.id,
      recipient: "ADMIN",
      eventType: "PAYMENT_CONFIRMED",
      message: `Reçu de paiement envoyé par ${order.customerName} pour la commande ${order.orderNumber}.`,
    });

    return NextResponse.json({ ok: true, receiptUrl }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/orders/[orderNumber]/receipt] Erreur:", err);
    return NextResponse.json(
      { error: "Erreur lors de l'envoi du reçu." },
      { status: 500 }
    );
  }
}
