export type RarityTier = "COMMON" | "UNCOMMON" | "RARE" | "EPIC" | "LEGENDARY";

export interface WordStat {
  word: string;
  occurrenceCount: number;
  rarityPercent: number;
  malePercent: number;
  femalePercent: number;
}

export interface WordAnalysis {
  word: string;
  originTag: string;
  literalMeaning: string;
  philosophy: string;
}

export interface AiAnalysis {
  words: WordAnalysis[];
  grandPhilosophy: string;
  rpgFlavorText: string;
}

export interface ScanResultDto {
  id: string;
  dexNumber: number;
  slug: string;
  displayName: string;
  rarityScore: number;
  rarityTier: RarityTier;
  wordStats: WordStat[];
  aiAnalysis: AiAnalysis;
  isPublic: boolean;
  scanCount: number;
  cached: boolean;
  createdAt: string;
}

export interface LeaderboardItemDto {
  dexNumber: number;
  slug: string;
  displayName: string;
  rarityScore: number;
  rarityTier: RarityTier;
  scanCount: number;
  createdAt: string;
}
