import type { ScanLog } from "@prisma/client";
import type { AiAnalysis, RarityTier, ScanResultDto, WordStat } from "@/lib/types";

export function serializeScanLog(record: ScanLog, cached: boolean): ScanResultDto {
  return {
    id: record.id,
    dexNumber: record.dexNumber,
    slug: record.slug,
    displayName: record.displayName,
    rarityScore: record.rarityScore,
    rarityTier: record.rarityTier as RarityTier,
    wordStats: record.wordStatsJson as unknown as WordStat[],
    aiAnalysis: record.aiAnalysisJson as unknown as AiAnalysis,
    isPublic: record.isPublic,
    scanCount: record.scanCount,
    cached,
    createdAt: record.createdAt.toISOString(),
  };
}
