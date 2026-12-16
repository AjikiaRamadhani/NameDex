import { cacheLife } from "next/cache";
import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { RetroBackground } from "@/components/RetroBackground";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ScannerConsole } from "@/components/ScannerConsole";

async function getTokenCount(): Promise<number> {
  "use cache";
  cacheLife("hours");
  try {
    const count = await prisma.nameToken.count();
    return count > 0 ? count : 5963;
  } catch {
    return 5963;
  }
}

async function ScannerSection() {
  const tokenCount = await getTokenCount();
  return <ScannerConsole tokenCount={tokenCount} />;
}

export default function HomePage() {
  return (
    <>
      <RetroBackground />
      <Navbar />

      <main
        id="top"
        className="relative z-10 flex-1 w-full max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col gap-section"
      >
        {/* Hero Title */}
        <section className="text-center flex flex-col items-center gap-gutter-md max-w-2xl mx-auto">
          <span className="font-label text-label-sm bg-surface-card text-primary border-2 border-border-legendary px-gutter-md py-gutter-xs uppercase shadow-[4px_4px_0px_#090A14]">
            8-BIT INDONESIAN NAME APPRAISAL
          </span>
          <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface text-balance">
            UNGKAP KELANGKAAN &amp; FILOSOFI NAMAMU
          </h1>
          <p className="font-body text-body-md sm:text-body-lg text-surface-muted text-pretty">
            Analisis statistik frekuensi nama Nusantara dipadukan dengan etimologi AI
            untuk membedah asal bahasa, makna kata, dan kartu koleksi RPG 9:16.
          </p>
        </section>

        <Suspense
          fallback={
            <div className="w-full max-w-3xl mx-auto bg-surface-charcoal border-4 border-border-pixel p-gutter-xl shadow-[8px_8px_0px_#090A14] text-center font-label text-label-sm text-primary">
              INITIALIZING SCANNER TERMINAL...
            </div>
          }
        >
          <ScannerSection />
        </Suspense>

        {/* Quick Info Cards */}
        <section
          aria-label="Scanner Highlights"
          className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch"
        >
          <article className="h-full bg-surface-card border-4 border-border-pixel p-gutter-lg shadow-[6px_6px_0px_#090A14] flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              <span className="inline-block w-fit font-label text-label-sm bg-primary text-on-primary px-gutter-sm py-gutter-xs uppercase">
                01 // RARITY ENGINE
              </span>
              <h2 className="font-headline text-headline-sm text-on-surface uppercase">
                LAPLACE SMOOTHING
              </h2>
              <p className="font-body text-body-md text-on-surface-card text-pretty">
                Menghitung skor kelangkaan 0–100 dari ribuan akar kata nama Indonesia
                serta estimasi rasio gender.
              </p>
            </div>
            <Link
              href="/codex"
              className="font-label text-label-sm text-primary hover:underline uppercase"
            >
              LIHAT RARITY CODEX &gt;
            </Link>
          </article>

          <article className="h-full bg-surface-card border-4 border-border-pixel p-gutter-lg shadow-[6px_6px_0px_#090A14] flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              <span className="inline-block w-fit font-label text-label-sm bg-rarity-epic text-on-rarity-epic px-gutter-sm py-gutter-xs uppercase">
                02 // ETYMOLOGY AI
              </span>
              <h2 className="font-headline text-headline-sm text-on-surface uppercase">
                FILOSOFI PER KATA
              </h2>
              <p className="font-body text-body-md text-on-surface-card text-pretty">
                Membedah akar bahasa Jawa, Sansekerta, Arab, Persia, Sunda, hingga
                serapan modern secara terstruktur.
              </p>
            </div>
            <Link
              href="/about"
              className="font-label text-label-sm text-primary hover:underline uppercase"
            >
              CARA KERJA SISTEM &gt;
            </Link>
          </article>

          <article className="h-full bg-surface-card border-4 border-border-legendary p-gutter-lg shadow-[6px_6px_0px_#090A14] flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              <span className="inline-block w-fit font-label text-label-sm bg-secondary text-on-secondary px-gutter-sm py-gutter-xs uppercase">
                03 // HOLO CARD
              </span>
              <h2 className="font-headline text-headline-sm text-primary uppercase">
                KARTU KOLEKSI 9:16
              </h2>
              <p className="font-body text-body-md text-on-surface-card text-pretty">
                Unduh kartu Trading Card 8-bit rasio 9:16 siap bagikan ke Instagram
                Story, TikTok, dan X.
              </p>
            </div>
            <Link
              href="/leaderboard"
              className="font-label text-label-sm text-primary hover:underline uppercase"
            >
              HALL OF LEGENDS &gt;
            </Link>
          </article>
        </section>
      </main>

      <Footer />
    </>
  );
}
