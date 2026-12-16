import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sanitizeAndValidateName } from "@/lib/name-utils";
import { checkRateLimit } from "@/lib/rate-limit";
import { calculateRarity } from "@/lib/rarity";
import { analyzeNameWithGemini } from "@/lib/gemini";
import { serializeScanLog } from "@/lib/scan-serializer";

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip") ?? "127.0.0.1";
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Terlalu banyak permintaan. Coba lagi dalam ${rate.retryAfterSeconds} detik.`,
        code: "RATE_LIMIT_EXCEEDED",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rate.retryAfterSeconds),
        },
      }
    );
  }

  let body: { fullName?: unknown; isPublic?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Payload JSON tidak valid.", code: "INVALID_JSON" },
      { status: 400 }
    );
  }

  const validation = sanitizeAndValidateName(String(body.fullName ?? ""));
  if (!validation.ok) {
    return NextResponse.json(
      { error: validation.error, code: validation.code },
      { status: 400 }
    );
  }

  const isPublicRequested = Boolean(body.isPublic);
  const { displayName, fullNameNormalized, slug, tokens } = validation;

  try {
    const existing = await prisma.scanLog.findUnique({
      where: { fullNameNormalized },
    });

    if (existing) {
      const updated = await prisma.scanLog.update({
        where: { id: existing.id },
        data: {
          scanCount: { increment: 1 },
          ...(isPublicRequested && !existing.isPublic ? { isPublic: true } : {}),
        },
      });
      return NextResponse.json(serializeScanLog(updated, true));
    }

    const rarity = await calculateRarity(tokens);
    const aiAnalysis = await analyzeNameWithGemini({
      displayName,
      rarityScore: rarity.rarityScore,
      rarityTier: rarity.rarityTier,
      wordStats: rarity.wordStats,
    });

    const created = await prisma.scanLog.create({
      data: {
        slug,
        fullNameNormalized,
        displayName,
        rarityScore: rarity.rarityScore,
        rarityTier: rarity.rarityTier,
        wordStatsJson: rarity.wordStats as unknown as Prisma.InputJsonValue,
        aiAnalysisJson: aiAnalysis as unknown as Prisma.InputJsonValue,
        isPublic: isPublicRequested,
      },
    });

    return NextResponse.json(serializeScanLog(created, false));
  } catch (error) {
    console.error("[POST /api/scan] Error:", error);
    const message =
      error instanceof Error && error.message.includes("GEMINI_API_KEY")
        ? "GEMINI_API_KEY belum dikonfigurasi di server (.env)."
        : "Gagal memindai nama. Silakan coba lagi beberapa saat.";

    return NextResponse.json(
      { error: message, code: "SCAN_FAILED" },
      { status: 500 }
    );
  }
}
