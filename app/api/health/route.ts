import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const timestamp = new Date().toISOString();

  if (
    !process.env.DATABASE_URL ||
    process.env.DATABASE_URL.includes("localhost:5432/namedex") ||
    process.env.DATABASE_URL.includes("[YOUR-PASSWORD]")
  ) {
    return NextResponse.json(
      {
        status: "degraded",
        database: "disconnected",
        timestamp,
        message: "DATABASE_URL is not configured yet in .env",
      },
      { status: 503 }
    );
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: "ok",
      database: "connected",
      timestamp,
      message: "NameDex API and PostgreSQL connection are healthy.",
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "error",
        database: "disconnected",
        timestamp,
        message:
          error instanceof Error ? error.message : "Failed to connect to PostgreSQL.",
      },
      { status: 503 }
    );
  }
}
