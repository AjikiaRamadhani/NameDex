import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeScanLog } from "@/lib/scan-serializer";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const normalizedSlug = slug.trim().toLowerCase();

  if (!normalizedSlug) {
    return NextResponse.json(
      { error: "Slug tidak valid.", code: "INVALID_SLUG" },
      { status: 400 }
    );
  }

  try {
    const record = await prisma.scanLog.findUnique({
      where: { slug: normalizedSlug },
    });

    if (!record) {
      return NextResponse.json(
        { error: "Data hasil scan tidak ditemukan.", code: "NOT_FOUND" },
        { status: 404 }
      );
    }

    return NextResponse.json(serializeScanLog(record, true));
  } catch (error) {
    console.error("[GET /api/scan/[slug]] Error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data hasil scan.", code: "FETCH_FAILED" },
      { status: 500 }
    );
  }
}
