import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import type { AiAnalysis, RarityTier } from "@/lib/types";
import { RetroBackground } from "@/components/RetroBackground";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { formatDexNumber, getTierStyle } from "@/components/RarityUtils";

async function LeaderboardTable({ sort }: { sort: "rarest" | "popular" }) {
  const items = await prisma.scanLog.findMany({
    where: { isPublic: true },
    orderBy:
      sort === "popular"
        ? [{ scanCount: "desc" }, { rarityScore: "desc" }]
        : [{ rarityScore: "desc" }, { scanCount: "desc" }],
    take: 30,
  });

  if (items.length === 0) {
    return (
      <div className="bg-surface border-4 border-border-pixel p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
        <p className="font-body text-body-md text-surface-muted">
          Belum ada nama yang masuk ke Hall of Fame publik. Jadilah yang pertama
          dengan mencentang opsi publik saat memindai namamu!
        </p>
        <Link
          href="/"
          className="bg-primary text-on-primary border-4 border-border-pixel px-gutter-md py-gutter-sm font-label text-label-sm uppercase shadow-[4px_4px_0px_#090A14]"
        >
          SCAN SEKARANG &gt;
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b-4 border-surface-card font-label text-label-sm text-surface-muted uppercase">
            <th className="py-gutter-sm pr-gutter-sm">RANK</th>
            <th className="py-gutter-sm pr-gutter-sm">SUBJECT NAME</th>
            <th className="py-gutter-sm pr-gutter-sm hidden md:table-cell">ORIGINS</th>
            <th className="py-gutter-sm pr-gutter-sm">TIER</th>
            <th className="py-gutter-sm pr-gutter-sm text-right">SCANS</th>
            <th className="py-gutter-sm text-right">XP</th>
          </tr>
        </thead>
        <tbody className="divide-y-2 divide-surface-card font-body text-body-md">
          {items.map((item, idx) => {
            const tierStyle = getTierStyle(item.rarityTier as RarityTier);
            const ai = item.aiAnalysisJson as unknown as AiAnalysis | null;
            const origins =
              ai?.words
                ?.map((w) => w.originTag.split("/")[0].trim().toUpperCase())
                .slice(0, 3)
                .join(" • ") ?? "NUSANTARA";

            return (
              <tr key={item.id} className="hover:bg-surface-card/40">
                <td
                  className={`py-gutter-md pr-gutter-sm font-label text-label-sm tabular-nums ${
                    idx < 3 ? "text-primary" : "text-surface-muted"
                  }`}
                >
                  #{String(idx + 1).padStart(2, "0")}
                </td>
                <td className="py-gutter-md pr-gutter-sm">
                  <Link
                    href={`/hasil/${item.slug}`}
                    className="flex flex-col hover:text-primary"
                  >
                    <span className="font-body text-body-md text-on-surface font-bold">
                      {item.displayName}
                    </span>
                    <span className="font-body text-body-sm text-surface-muted tabular-nums">
                      {formatDexNumber(item.dexNumber)}
                    </span>
                  </Link>
                </td>
                <td className="py-gutter-md pr-gutter-sm font-body text-body-sm text-surface-muted hidden md:table-cell">
                  {origins}
                </td>
                <td className="py-gutter-md pr-gutter-sm">
                  <span
                    className={`inline-block font-label text-[10px] ${tierStyle.badgeClass} px-gutter-sm py-gutter-xs uppercase`}
                  >
                    {item.rarityTier}
                  </span>
                </td>
                <td className="py-gutter-md pr-gutter-sm text-right font-body text-body-sm text-surface-muted tabular-nums">
                  {item.scanCount}x
                </td>
                <td className="py-gutter-md text-right font-label text-label-sm text-primary tabular-nums">
                  {item.rarityScore.toFixed(1)}%
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

async function LeaderboardContent({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string }>;
}) {
  const sp = await searchParams;
  const sort = sp.sort === "popular" ? "popular" : "rarest";

  return (
    <section className="bg-surface-charcoal border-4 border-border-pixel p-gutter-lg sm:p-gutter-xl shadow-[8px_8px_0px_#090A14] flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md border-b-4 border-surface-card pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-display text-display-lg-mobile md:text-headline-lg text-primary uppercase">
            HALL OF LEGENDS — LEADERBOARD
          </h1>
          <p className="font-body text-body-md text-surface-muted">
            Daftar nama publik (opt-in) paling langka dan paling sering dipindai di
            NameDex.
          </p>
        </div>

        <div className="flex items-center gap-gutter-xs">
          <Link
            href="/leaderboard?sort=rarest"
            className={`font-label text-[10px] border-2 border-border-pixel px-gutter-md py-gutter-xs uppercase ${
              sort === "rarest"
                ? "bg-primary text-on-primary"
                : "bg-surface-card text-on-surface-card hover:bg-rarity-rare"
            }`}
          >
            TERLANGKA
          </Link>
          <Link
            href="/leaderboard?sort=popular"
            className={`font-label text-[10px] border-2 border-border-pixel px-gutter-md py-gutter-xs uppercase ${
              sort === "popular"
                ? "bg-primary text-on-primary"
                : "bg-surface-card text-on-surface-card hover:bg-rarity-rare"
            }`}
          >
            TERPOPULER
          </Link>
        </div>
      </header>

      <LeaderboardTable sort={sort} />
    </section>
  );
}

export default function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string }>;
}) {
  return (
    <>
      <RetroBackground />
      <Navbar />

      <main
        id="top"
        className="relative z-10 flex-1 w-full max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl"
      >
        <Suspense
          fallback={
            <div className="bg-surface-charcoal border-4 border-border-pixel p-gutter-xl shadow-[8px_8px_0px_#090A14] text-center font-label text-label-sm text-primary">
              LOADING HALL OF LEGENDS...
            </div>
          }
        >
          <LeaderboardContent searchParams={searchParams} />
        </Suspense>
      </main>

      <Footer />
    </>
  );
}
