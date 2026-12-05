import { describe, it, expect } from "vitest";
import crypto from "node:crypto";
import { verifyWaveWebhookSignature } from "../wave";

describe("verifyWaveWebhookSignature", () => {
  it("valide une signature Wave-Signature authentique", () => {
    const secret = "whsec_test_old_ameublement";
    const timestamp = "1733310000";
    const rawBody = JSON.stringify({ id: "evt_1", type: "checkout.session.completed" });
    const sig = crypto
      .createHmac("sha256", secret)
      .update(`${timestamp}${rawBody}`, "utf8")
      .digest("hex");

    const valid = verifyWaveWebhookSignature(rawBody, `t=${timestamp},v1=${sig}`, secret);
    expect(valid).toBe(true);
  });

  it("rejette une signature falsifiée", () => {
    const valid = verifyWaveWebhookSignature(
      "{}",
      "t=1733310000,v1=deadbeef",
      "whsec_test_old_ameublement"
    );
    expect(valid).toBe(false);
  });
});
