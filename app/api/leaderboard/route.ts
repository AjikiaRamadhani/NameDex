import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const sort = searchParams.get("sort") === "popular" ? "popular" : "rarest";
  const rawLimit = Number(searchParams.get("limit") ?? 20);
  const limit = Number.isFinite(rawLimit)
    ? Math.max(1, Math.min(50, Math.floor(rawLimit)))
    : 20;

  try {
    const items = await prisma.scanLog.findMany({
      where: { isPublic: true },
      orderBy:
        sort === "popular"
          ? [{ scanCount: "desc" }, { rarityScore: "desc" }]
          : [{ rarityScore: "desc" }, { scanCount: "desc" }],
      take: limit,
      select: {
        dexNumber: true,
        slug: true,
        displayName: true,
        rarityScore: true,
        rarityTier: true,
        scanCount: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      sort,
      total: items.length,
      items: items.map((item) => ({
        ...item,
        createdAt: item.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("[GET /api/leaderboard] Error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data Hall of Fame.", code: "LEADERBOARD_FAILED" },
      { status: 500 }
    );
  }
}
