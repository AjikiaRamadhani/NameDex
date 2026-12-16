import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { serializeScanLog } from "@/lib/scan-serializer";
import { RetroBackground } from "@/components/RetroBackground";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ScanResultView } from "@/components/ScanResultView";
import { PixelWarningIcon } from "@/components/PixelIcons";

async function ResultLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const normalizedSlug = slug.trim().toLowerCase();
  const record = await prisma.scanLog.findUnique({
    where: { slug: normalizedSlug },
  });

  if (!record) {
    return (
      <section className="w-full max-w-2xl mx-auto bg-surface-charcoal border-4 border-rarity-epic p-gutter-xl shadow-[8px_8px_0px_#090A14] flex flex-col items-center text-center gap-gutter-lg">
        <PixelWarningIcon className="w-12 h-12" />
        <h1 className="font-headline text-headline-md text-primary uppercase">
          ARCHIVAL ENTRY NOT FOUND
        </h1>
        <p className="font-body text-body-md text-surface-muted">
          Data scan untuk &ldquo;{normalizedSlug}&rdquo; belum tersimpan di arsip
          NameDex. Pindai nama tersebut melalui Scanner Console sekarang!
        </p>
        <Link
          href="/"
          className="bg-primary text-on-primary border-4 border-border-pixel px-gutter-lg py-gutter-md font-label text-label-sm uppercase shadow-[4px_4px_0px_#090A14] hover:brightness-105"
        >
          KEMBALI KE SCANNER &gt;
        </Link>
      </section>
    );
  }

  return <ScanResultView result={serializeScanLog(record, true)} />;
}

export default function ResultPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <>
      <RetroBackground />
      <Navbar />

      <main
        id="top"
        className="relative z-10 flex-1 w-full max-w-[1200px] mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col gap-section"
      >
        <Suspense
          fallback={
            <div className="w-full bg-surface-charcoal border-4 border-border-pixel p-gutter-xl shadow-[8px_8px_0px_#090A14] text-center font-label text-label-sm text-primary">
              LOADING CHARACTER STAT SHEET...
            </div>
          }
        >
          <ResultLoader params={params} />
        </Suspense>
      </main>

      <Footer />
    </>
  );
}
