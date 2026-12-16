"use client";

import { useRef } from "react";
import type { ScanResultDto } from "@/lib/types";
import { PixelCloseIcon, PixelCrestIcon } from "@/components/PixelIcons";
import { formatDexNumber, getTierFromPercent, getTierStyle } from "@/components/RarityUtils";

interface TradingCardModalProps {
  result: ScanResultDto;
  open: boolean;
  onClose: () => void;
  onExportPng?: (cardElement: HTMLDivElement) => void;
  exporting?: boolean;
}

export function TradingCardModal({
  result,
  open,
  onClose,
  onExportPng,
  exporting = false,
}: TradingCardModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  if (!open) return null;

  const tierStyle = getTierStyle(result.rarityTier);
  const topThreeWords = result.wordStats.slice(0, 3);
  const analysisMap = new Map(
    result.aiAnalysis.words.map((w) => [w.word.toLowerCase(), w])
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-gutter-sm sm:p-gutter-md bg-pixel-shadow/80 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="9:16 Trading Card Modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-sm max-h-[calc(100dvh-16px)] sm:max-h-[calc(100dvh-32px)] overflow-y-auto bg-surface-charcoal border-4 border-border-legendary p-gutter-md sm:p-gutter-lg shadow-[8px_8px_0px_#090A14] flex flex-col items-center gap-gutter-md my-auto">
        <div className="w-full flex items-center justify-between border-b-4 border-surface-card pb-gutter-sm">
          <span className="font-label text-label-sm text-primary uppercase">
            9:16 SHARE CARD
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close card modal"
            className="bg-rarity-epic text-on-rarity-epic border-4 border-border-pixel p-gutter-xs shadow-[4px_4px_0px_#090A14] hover:brightness-110 active:translate-x-[2px] active:translate-y-[2px] cursor-pointer"
          >
            <PixelCloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* 9:16 Retro Hologram Trading Card */}
        <div
          ref={cardRef}
          className="w-full max-w-[300px] aspect-[9/16] holo-card-bg border-4 border-border-legendary p-gutter-md shadow-[6px_6px_0px_#090A14] flex flex-col justify-between gap-gutter-sm"
        >
          <div className="flex items-center justify-between border-b-2 border-border-legendary pb-gutter-xs">
            <span className="font-label text-label-sm text-primary uppercase">
              NameDex
            </span>
            <span className="font-label text-label-sm text-on-surface tabular-nums">
              {formatDexNumber(result.dexNumber)}
            </span>
          </div>

          <div className="bg-surface-card border-2 border-border-pixel p-gutter-md flex flex-col items-center text-center gap-gutter-sm">
            <PixelCrestIcon className="w-11 h-11 text-primary" />
            <h2 className="w-full font-headline text-headline-sm text-on-surface uppercase text-balance break-words leading-tight">
              {result.displayName}
            </h2>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-label text-label-sm text-primary tracking-widest">
                {tierStyle.stars}
              </span>
              <span className="font-label text-[9px] text-on-surface tabular-nums">
                {result.rarityScore.toFixed(1)}%
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs bg-surface border-2 border-border-pixel p-gutter-sm">
            {topThreeWords.map((stat) => {
              const info = analysisMap.get(stat.word.toLowerCase());
              const wordTier = getTierFromPercent(stat.rarityPercent);
              const wordStyle = getTierStyle(wordTier);
              const originShort = info?.originTag
                ? info.originTag.split("/")[0].trim().toUpperCase()
                : "NUSANTARA";

              return (
                <div
                  key={stat.word}
                  className="flex items-center justify-between gap-gutter-xs font-label text-[9px]"
                >
                  <span className={`${wordStyle.textClass} truncate`}>
                    {stat.word.toUpperCase()} ({originShort})
                  </span>
                  <span className="text-on-surface tabular-nums shrink-0">
                    {Math.round(stat.rarityPercent)}%
                  </span>
                </div>
              );
            })}
          </div>

          <p className="font-body text-[11px] leading-snug text-surface-muted text-center text-pretty px-gutter-xs">
            &ldquo;{result.aiAnalysis.rpgFlavorText}&rdquo;
          </p>

          <div className="flex flex-col gap-gutter-xs border-t-2 border-surface-card pt-gutter-xs">
            <div className="flex items-center justify-between">
              <span className={`font-label text-[9px] ${tierStyle.textClass}`}>
                {result.rarityTier}
              </span>
              <span className="font-label text-[9px] text-surface-muted">
                9:16 CARD
              </span>
            </div>
            <p className="font-body text-[8px] text-surface-muted/80 text-center leading-tight">
              Estimasi statistik dataset publik • Filosofi oleh AI
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={exporting}
          onClick={() => {
            if (cardRef.current && onExportPng) {
              onExportPng(cardRef.current);
            }
          }}
          className="w-full inline-flex items-center justify-center gap-gutter-sm bg-secondary text-on-secondary border-4 border-border-pixel px-gutter-lg py-gutter-md font-label text-label-sm uppercase shadow-[4px_4px_0px_#090A14] border-b-[8px] border-b-bevel-emerald hover:brightness-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_#090A14] disabled:opacity-60 cursor-pointer"
        >
          <span>{exporting ? "GENERATING PNG..." : "DOWNLOAD CARD [PNG]"}</span>
        </button>
      </div>
    </div>
  );
}
