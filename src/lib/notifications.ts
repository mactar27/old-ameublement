import { prisma } from "./prisma";

export type NotificationEventType =
  | "ORDER_CREATED"
  | "PAYMENT_CONFIRMED"
  | "STATUS_CHANGED"
  | "ADMIN_NEW_ORDER";

interface NotifyInput {
  orderId?: string;
  recipient: string;
  eventType: NotificationEventType;
  message: string;
}

/**
 * Enregistre et diffuse une notification sans jamais bloquer le processus de commande.
 */
export async function dispatchNotification(input: NotifyInput): Promise<void> {
  try {
    await prisma.notificationLog.create({
      data: {
        orderId: input.orderId,
        recipient: input.recipient,
        channel: "SYSTEM",
        eventType: input.eventType,
        message: input.message,
        status: "LOGGED",
      },
    });
  } catch (err) {
    console.error("[Notifications] Erreur non-bloquante:", err);
  }
}
