"use client";

import { useState } from "react";
import Link from "next/link";
import type { ScanResultDto } from "@/lib/types";
import {
  formatDexNumber,
  getTierFromPercent,
  getTierStyle,
} from "@/components/RarityUtils";
import { TradingCardModal } from "@/components/TradingCardModal";

export function ScanResultView({ result }: { result: ScanResultDto }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);

  const tierStyle = getTierStyle(result.rarityTier);
  const filledSegments = Math.max(
    1,
    Math.min(10, Math.round(result.rarityScore / 10))
  );

  const analysisMap = new Map(
    result.aiAnalysis.words.map((w) => [w.word.toLowerCase(), w])
  );

  // Dynamic responsive columns for 1 to 6 words without overflow
  const wordCount = result.wordStats.length;
  const gridColsClass =
    wordCount === 1
      ? "grid-cols-1 max-w-xl"
      : wordCount === 2
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleExportPng = async (cardEl: HTMLDivElement) => {
    setExporting(true);
    try {
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(cardEl, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: "#222034",
      });
      const link = document.createElement("a");
      link.download = `namedex-${result.slug}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Failed to export PNG:", err);
      alert("Gagal membuat gambar PNG. Silakan coba lagi.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <section aria-label="Results Dashboard" className="flex flex-col gap-gutter-xl">
      {/* Main Rarity Banner */}
      <article
        className={`bg-surface-card border-4 ${tierStyle.borderClass} p-gutter-lg sm:p-gutter-xl shadow-[8px_8px_0px_#090A14] flex flex-col gap-gutter-lg`}
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b-4 border-surface-charcoal pb-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-md">
            <span
              role="status"
              className="inline-flex items-center bg-surface-charcoal text-primary border-2 border-border-legendary px-gutter-sm py-gutter-xs font-label text-label-sm tabular-nums"
            >
              {formatDexNumber(result.dexNumber)}
            </span>
            <span
              role="status"
              className={`inline-flex items-center gap-gutter-xs ${tierStyle.badgeClass} border-4 border-border-pixel px-gutter-md py-gutter-xs font-label text-label-sm uppercase shadow-[4px_4px_0px_#090A14]`}
            >
              {tierStyle.label}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={handleCopyLink}
              className="bg-surface-charcoal text-on-surface border-4 border-border-pixel px-gutter-md py-gutter-xs font-label text-label-sm uppercase shadow-[4px_4px_0px_#090A14] hover:bg-surface active:translate-x-[2px] active:translate-y-[2px] cursor-pointer"
            >
              {copied ? "LINK COPIED!" : "SHARE LINK"}
            </button>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="bg-secondary text-on-secondary border-4 border-border-pixel px-gutter-md py-gutter-xs font-label text-label-sm uppercase shadow-[4px_4px_0px_#090A14] hover:brightness-105 active:translate-x-[2px] active:translate-y-[2px] cursor-pointer"
            >
              OPEN 9:16 CARD
            </button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm min-w-0">
            <span className="font-label text-label-sm text-surface-muted uppercase">
              SUBJECT FULL NAME • SCANNED {result.scanCount}X
            </span>
            <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface text-balance break-words">
              {result.displayName}
            </h1>
          </div>

          {/* 8-bit segmented HP/XP-style progress bar */}
          <div className="w-full lg:w-96 flex flex-col gap-gutter-sm bg-surface-charcoal border-4 border-border-pixel p-gutter-md shrink-0">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-sm text-primary uppercase">
                OVERALL RARITY XP
              </span>
              <span className="font-label text-label-lg text-primary tabular-nums">
                {result.rarityScore.toFixed(2)}%
              </span>
            </div>
            <div
              className="grid grid-cols-10 gap-gutter-xs"
              aria-label={`Overall rarity ${result.rarityScore}%`}
            >
              {Array.from({ length: 10 }).map((_, idx) => (
                <span
                  key={idx}
                  className={`h-5 border-2 border-pixel-shadow ${
                    idx < filledSegments ? tierStyle.barClass : "bg-surface"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </article>

      {/* Word-by-Word Skill Breakdown */}
      <div className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-primary uppercase">
            WORD-BY-WORD SKILL BREAKDOWN
          </h2>
          <span className="font-body text-body-sm text-surface-muted">
            {wordCount} ACTIVE ETYMOLOGY {wordCount === 1 ? "NODE" : "NODES"}
          </span>
        </div>

        <div className={`grid ${gridColsClass} gap-gutter-lg items-stretch`}>
          {result.wordStats.map((stat, index) => {
            const analysis =
              analysisMap.get(stat.word.toLowerCase()) ??
              result.aiAnalysis.words[index];
            const wordTier = getTierFromPercent(stat.rarityPercent);
            const wordStyle = getTierStyle(wordTier);
            const wordSegments = Math.max(
              1,
              Math.min(8, Math.round((stat.rarityPercent / 100) * 8))
            );

            return (
              <article
                key={`${stat.word}-${index}`}
                className="h-full bg-surface-card text-on-surface-card border-4 border-border-pixel p-gutter-lg shadow-[6px_6px_0px_#090A14] flex flex-col justify-between gap-gutter-md"
              >
                <div className="flex flex-col gap-gutter-md">
                  <header className="flex items-start justify-between gap-gutter-sm border-b-4 border-surface-charcoal pb-gutter-sm">
                    <div className="flex flex-col gap-gutter-xs min-w-0">
                      <h3 className="font-headline text-headline-md text-primary uppercase break-words">
                        {stat.word.toUpperCase()}
                      </h3>
                      <span className="inline-block w-fit font-label text-label-sm bg-surface-charcoal text-on-surface border-2 border-border-pixel px-gutter-sm py-gutter-xs uppercase">
                        ORIGIN: {analysis?.originTag ?? "NUSANTARA"}
                      </span>
                    </div>
                    <span
                      className={`font-label text-label-sm ${wordStyle.badgeClass} px-gutter-sm py-gutter-xs border-2 border-pixel-shadow tabular-nums shrink-0`}
                    >
                      {Math.round(stat.rarityPercent)}%
                    </span>
                  </header>

                  {analysis?.literalMeaning && (
                    <div className="bg-surface-charcoal border-2 border-border-pixel px-gutter-sm py-gutter-xs">
                      <span className="font-label text-[9px] text-primary uppercase block">
                        LITERAL MEANING
                      </span>
                      <span className="font-body text-body-sm text-on-surface">
                        {analysis.literalMeaning}
                      </span>
                    </div>
                  )}

                  <p className="font-body text-body-md text-on-surface-card text-pretty">
                    {analysis?.philosophy ??
                      "Menyimpan makna karakter dan doa luhur dalam tradisi penamaan Nusantara."}
                  </p>
                </div>

                <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t-2 border-surface-charcoal">
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-sm text-surface-muted">
                        RARITY STAT
                      </span>
                      <span className={`font-label text-label-sm ${wordStyle.textClass}`}>
                        {wordTier}
                      </span>
                    </div>
                    <div className="grid grid-cols-8 gap-gutter-xs">
                      {Array.from({ length: 8 }).map((_, sIdx) => (
                        <span
                          key={sIdx}
                          className={`h-3 ${
                            sIdx < wordSegments ? wordStyle.barClass : "bg-surface-charcoal"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Gender Ratio Estimation */}
                  <div className="flex items-center justify-between font-body text-body-sm text-surface-muted pt-gutter-xs">
                    <span>♂ {stat.malePercent}%</span>
                    <span>DB: {stat.occurrenceCount}x</span>
                    <span>♀ {stat.femalePercent}%</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Grand Philosophy Box */}
      <article className="bg-surface-charcoal border-4 border-border-legendary p-gutter-lg sm:p-gutter-xl shadow-[8px_8px_0px_#090A14] flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b-4 border-surface-card pb-gutter-sm">
          <h2 className="font-headline text-headline-md text-primary uppercase">
            GRAND PHILOSOPHY &amp; PRAYER
          </h2>
          <span className="font-label text-label-sm text-secondary uppercase">
            SAGE ARCHIVIST SYNTHESIS
          </span>
        </div>

        <p className="font-body text-body-lg text-on-surface text-pretty">
          {result.aiAnalysis.grandPhilosophy}
        </p>

        <div className="bg-surface border-2 border-border-pixel p-gutter-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
          <p className="font-body text-body-sm text-primary">
            RPG TAGLINE: &ldquo;{result.aiAnalysis.rpgFlavorText}&rdquo;
          </p>
          <Link
            href="/"
            className="shrink-0 bg-primary text-on-primary border-4 border-border-pixel px-gutter-md py-gutter-xs font-label text-label-sm uppercase shadow-[4px_4px_0px_#090A14] hover:brightness-105"
          >
            SCAN ANOTHER NAME &gt;
          </Link>
        </div>
      </article>

      <TradingCardModal
        result={result}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onExportPng={handleExportPng}
        exporting={exporting}
      />
    </section>
  );
}
