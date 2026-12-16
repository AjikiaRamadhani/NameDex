import { prisma } from "@/lib/prisma";
import type { RarityTier, WordStat } from "@/lib/types";

const LAPLACE_ALPHA = 0.5;
const FALLBACK_MAX_OCCURRENCE = 2317;

let cachedMaxOccurrence: { value: number; expiresAt: number } | null = null;

async function getMaxOccurrenceCount(): Promise<number> {
  const now = Date.now();
  if (cachedMaxOccurrence && cachedMaxOccurrence.expiresAt > now) {
    return cachedMaxOccurrence.value;
  }

  const agg = await prisma.nameToken.aggregate({
    _max: { occurrenceCount: true },
  });

  const maxVal = Math.max(agg._max.occurrenceCount ?? 0, FALLBACK_MAX_OCCURRENCE);
  cachedMaxOccurrence = {
    value: maxVal,
    expiresAt: now + 5 * 60_000, // 5 minutes cache
  };
  return maxVal;
}

export function getRarityTier(score: number): RarityTier {
  if (score >= 97.0) return "LEGENDARY";
  if (score >= 85.0) return "EPIC";
  if (score >= 65.0) return "RARE";
  if (score >= 40.0) return "UNCOMMON";
  return "COMMON";
}

function toTitleCase(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

export interface RarityCalculationResult {
  rarityScore: number;
  rarityTier: RarityTier;
  wordStats: WordStat[];
}

/**
 * Calculates statistical name rarity using Laplace Smoothing (alpha = 0.5)
 * against the NameToken dataset in PostgreSQL.
 */
export async function calculateRarity(tokens: string[]): Promise<RarityCalculationResult> {
  const uniqueTokens = Array.from(new Set(tokens));

  const [dbTokens, maxOccurrence] = await Promise.all([
    prisma.nameToken.findMany({
      where: { word: { in: uniqueTokens } },
    }),
    getMaxOccurrenceCount(),
  ]);

  const tokenMap = new Map(dbTokens.map((t) => [t.word, t]));
  const maxSmoothed = maxOccurrence + LAPLACE_ALPHA;
  const logDenom = Math.log(maxSmoothed / LAPLACE_ALPHA);

  const wordStats: WordStat[] = tokens.map((token) => {
    const record = tokenMap.get(token);
    const occurrenceCount = record?.occurrenceCount ?? 0;
    const maleCount = record?.maleCount ?? 0;
    const femaleCount = record?.femaleCount ?? 0;

    const smoothed = occurrenceCount + LAPLACE_ALPHA;
    const rawRarity = 100 * (1 - Math.log(smoothed / LAPLACE_ALPHA) / logDenom);
    const rarityPercent = Number(Math.max(5.0, Math.min(99.9, rawRarity)).toFixed(1));

    const genderTotal = maleCount + femaleCount;
    const malePercent =
      genderTotal > 0 ? Number(((maleCount / genderTotal) * 100).toFixed(1)) : 50.0;
    const femalePercent =
      genderTotal > 0 ? Number((100 - malePercent).toFixed(1)) : 50.0;

    return {
      word: toTitleCase(token),
      occurrenceCount,
      rarityPercent,
      malePercent,
      femalePercent,
    };
  });

  // Average word rarity + slight multi-word combination uniqueness bonus
  const avgRarity =
    wordStats.reduce((sum, item) => sum + item.rarityPercent, 0) / wordStats.length;
  const comboBonus = Math.min(4.0, (wordStats.length - 1) * 1.25);
  const rarityScore = Number(Math.min(99.99, Math.max(0.0, avgRarity + comboBonus)).toFixed(2));
  const rarityTier = getRarityTier(rarityScore);

  return {
    rarityScore,
    rarityTier,
    wordStats,
  };
}
