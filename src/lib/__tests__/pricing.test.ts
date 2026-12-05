import { describe, it, expect } from "vitest";
import { calculateOrderTotals } from "../pricing";

describe("calculateOrderTotals", () => {
  it("calcule un acompte exact de 50 % pour un salon à 300 000 FCFA", () => {
    const totals = calculateOrderTotals([{ unitPriceFcfa: 300000, quantity: 1 }], 0);
    expect(totals.subtotalFcfa).toBe(300000);
    expect(totals.totalFcfa).toBe(300000);
    expect(totals.depositExpectedFcfa).toBe(150000);
    expect(totals.balanceRemainingFcfa).toBe(150000);
  });

  it("inclut les frais de livraison dans le calcul de l'acompte de 50 %", () => {
    const totals = calculateOrderTotals(
      [{ unitPriceFcfa: 250000, quantity: 2 }],
      10000
    );
    expect(totals.subtotalFcfa).toBe(500000);
    expect(totals.totalFcfa).toBe(510000);
    expect(totals.depositExpectedFcfa).toBe(255000);
    expect(totals.balanceRemainingFcfa).toBe(255000);
  });

  it("garantit que acompte + solde === total même pour un montant impair", () => {
    const totals = calculateOrderTotals([{ unitPriceFcfa: 100001, quantity: 1 }], 0);
    expect(totals.depositExpectedFcfa + totals.balanceRemainingFcfa).toBe(
      totals.totalFcfa
    );
  });

  it("rejette une commande vide", () => {
    expect(() => calculateOrderTotals([], 0)).toThrow();
  });
});
