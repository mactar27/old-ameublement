import crypto from "node:crypto";

export interface CreateWaveCheckoutInput {
  orderNumber: string;
  amountFcfa: number;
  successUrl: string;
  errorUrl: string;
}

export interface WaveCheckoutResult {
  configured: boolean;
  checkoutId?: string;
  waveLaunchUrl?: string;
  error?: string;
}

export const DEFAULT_WAVE_PAYMENT_LINK =
  "https://pay.wave.com/m/M_sn_Jssny2aQ5ANE/c/sn/";

export function buildWavePaymentLink(amountFcfa?: number): string {
  const base = (
    process.env.WAVE_PAYMENT_LINK || DEFAULT_WAVE_PAYMENT_LINK
  ).trim();
  if (!amountFcfa || amountFcfa <= 0) return base;
  const separator = base.includes("?") ? "&" : "?";
  return `${base}${separator}amount=${Math.round(amountFcfa)}`;
}

export function isWaveConfigured(): boolean {
  return Boolean(process.env.WAVE_API_KEY && process.env.WAVE_API_KEY.trim().length > 0);
}

/**
 * Crée une session de paiement Wave Checkout API.
 * Si les clés API Wave ne sont pas encore configurées, retourne configured: false
 * sans bloquer la création de la commande.
 */
export async function createWaveCheckoutSession(
  input: CreateWaveCheckoutInput
): Promise<WaveCheckoutResult> {
  const apiKey = process.env.WAVE_API_KEY?.trim();
  if (!apiKey) {
    return { configured: false };
  }

  const baseUrl = (process.env.WAVE_API_BASE_URL || "https://api.wave.com").replace(
    /\/+$/,
    ""
  );

  try {
    const response = await fetch(`${baseUrl}/v1/checkout/sessions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: String(input.amountFcfa),
        currency: "XOF",
        client_reference: input.orderNumber,
        success_url: input.successUrl,
        error_url: input.errorUrl,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[Wave] Erreur création session:", response.status, errorText);
      return {
        configured: true,
        error: `Erreur Wave (${response.status})`,
      };
    }

    const data = (await response.json()) as {
      id?: string;
      wave_launch_url?: string;
    };

    if (!data.id || !data.wave_launch_url) {
      return {
        configured: true,
        error: "Réponse Wave incomplète.",
      };
    }

    return {
      configured: true,
      checkoutId: data.id,
      waveLaunchUrl: data.wave_launch_url,
    };
  } catch (err) {
    console.error("[Wave] Exception réseau:", err);
    return {
      configured: true,
      error: "Impossible de joindre l'API Wave.",
    };
  }
}

/**
 * Vérifie la signature du webhook Wave (en-tête Wave-Signature: t=<ts>,v1=<hmac>).
 */
export function verifyWaveWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  webhookSecret: string | undefined
): boolean {
  if (!signatureHeader || !webhookSecret) {
    return false;
  }

  const parts = signatureHeader.split(",").map((p) => p.trim());
  let timestamp = "";
  const signatures: string[] = [];

  for (const part of parts) {
    if (part.startsWith("t=")) {
      timestamp = part.slice(2);
    } else if (part.startsWith("v1=")) {
      signatures.push(part.slice(3));
    }
  }

  if (!timestamp || signatures.length === 0) {
    return false;
  }

  const payloadToSign = `${timestamp}${rawBody}`;
  const expectedHmac = crypto
    .createHmac("sha256", webhookSecret)
    .update(payloadToSign, "utf8")
    .digest("hex");

  const expectedBuf = Buffer.from(expectedHmac, "hex");
  return signatures.some((sig) => {
    try {
      const sigBuf = Buffer.from(sig, "hex");
      return (
        sigBuf.length === expectedBuf.length &&
        crypto.timingSafeEqual(sigBuf, expectedBuf)
      );
    } catch {
      return false;
    }
  });
}
