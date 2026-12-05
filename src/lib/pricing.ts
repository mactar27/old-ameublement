export interface PricedItemInput {
  unitPriceFcfa: number;
  quantity: number;
}

export interface OrderTotals {
  subtotalFcfa: number;
  deliveryFeeFcfa: number;
  totalFcfa: number;
  depositExpectedFcfa: number;
  balanceRemainingFcfa: number;
}

/**
 * Calcule les totaux de commande côté serveur.
 * Règle métier obligatoire : acompte fixe de 50 % à la commande, 50 % à la livraison.
 */
export function calculateOrderTotals(
  items: PricedItemInput[],
  deliveryFeeFcfa = 0
): OrderTotals {
  if (items.length === 0) {
    throw new Error("La commande doit contenir au moins un article.");
  }

  let subtotalFcfa = 0;
  for (const item of items) {
    if (!Number.isInteger(item.unitPriceFcfa) || item.unitPriceFcfa < 0) {
      throw new Error("Prix unitaire invalide.");
    }
    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      throw new Error("Quantité invalide.");
    }
    subtotalFcfa += item.unitPriceFcfa * item.quantity;
  }

  const safeDeliveryFee = Math.max(0, Math.round(deliveryFeeFcfa));
  const totalFcfa = subtotalFcfa + safeDeliveryFee;
  const depositExpectedFcfa = Math.round(totalFcfa * 0.5);
  const balanceRemainingFcfa = totalFcfa - depositExpectedFcfa;

  return {
    subtotalFcfa,
    deliveryFeeFcfa: safeDeliveryFee,
    totalFcfa,
    depositExpectedFcfa,
    balanceRemainingFcfa,
  };
}

export function formatFcfa(amount: number): string {
  return `${new Intl.NumberFormat("fr-FR").format(amount)} FCFA`;
}

export function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `OLD-${y}${m}${d}-${rand}`;
}
