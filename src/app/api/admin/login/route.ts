import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { setAdminSessionCookie } from "@/lib/auth";

const loginSchema = z.object({
  code: z.string().regex(/^\d{4,12}$/, "Entrez un code numérique valide."),
});

// Limitation anti-brute-force en mémoire par IP (8 tentatives / 15 min)
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000;
const attemptsByIp = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = attemptsByIp.get(ip);
  if (!entry || entry.resetAt <= now) {
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(ip: string) {
  const now = Date.now();
  const entry = attemptsByIp.get(ip);
  if (!entry || entry.resetAt <= now) {
    attemptsByIp.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function verifyAccessCode(inputCode: string): boolean {
  const expected = (process.env.ADMIN_ACCESS_CODE || "271099").trim();
  const providedBuf = Buffer.from(inputCode.trim(), "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (providedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Trop de tentatives. Réessayez dans 15 minutes." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Code invalide." },
        { status: 400 }
      );
    }

    if (!verifyAccessCode(parsed.data.code)) {
      recordFailure(ip);
      return NextResponse.json({ error: "Code d'accès incorrect." }, { status: 401 });
    }

    const admin = await prisma.adminUser.findFirst({
      orderBy: { createdAt: "asc" },
    });

    attemptsByIp.delete(ip);
    await setAdminSessionCookie({
      userId: admin?.id || "admin-code",
      email: admin?.email || process.env.ADMIN_DEFAULT_EMAIL || "admin@old-ameublement.sn",
      name: admin?.name || "Administrateur OLD Ameublement",
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[POST /api/admin/login] Erreur:", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
