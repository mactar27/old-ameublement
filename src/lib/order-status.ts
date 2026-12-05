import type { OrderStatus } from "@prisma/client";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  AWAITING_PAYMENT: "En attente de paiement",
  DEPOSIT_PAID: "Acompte payé",
  CONFIRMED: "Commande confirmée",
  IN_PRODUCTION: "En fabrication",
  READY: "Prête",
  OUT_FOR_DELIVERY: "En livraison",
  DELIVERED: "Livrée",
  CANCELLED: "Annulée",
};

export const ORDER_STATUS_LIST: OrderStatus[] = [
  "AWAITING_PAYMENT",
  "DEPOSIT_PAID",
  "CONFIRMED",
  "IN_PRODUCTION",
  "READY",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];
