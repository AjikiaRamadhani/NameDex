import type { RarityTier } from "@/lib/types";

export interface TierStyle {
  badgeClass: string;
  barClass: string;
  textClass: string;
  borderClass: string;
  stars: string;
  label: string;
}

export function getTierStyle(tier: RarityTier): TierStyle {
  switch (tier) {
    case "LEGENDARY":
      return {
        badgeClass: "bg-rarity-legendary text-on-rarity-legendary",
        barClass: "bg-rarity-legendary",
        textClass: "text-primary",
        borderClass: "border-border-legendary",
        stars: "★★★★★",
        label: "★ LEGENDARY RARITY",
      };
    case "EPIC":
      return {
        badgeClass: "bg-rarity-epic text-on-rarity-epic",
        barClass: "bg-rarity-epic",
        textClass: "text-rarity-epic",
        borderClass: "border-border-pixel",
        stars: "★★★★☆",
        label: "◆ EPIC RARITY",
      };
    case "RARE":
      return {
        badgeClass: "bg-rarity-rare text-on-rarity-rare",
        barClass: "bg-rarity-rare",
        textClass: "text-rarity-rare",
        borderClass: "border-border-pixel",
        stars: "★★★☆☆",
        label: "◈ RARE RARITY",
      };
    case "UNCOMMON":
      return {
        badgeClass: "bg-rarity-uncommon text-on-rarity-uncommon",
        barClass: "bg-rarity-uncommon",
        textClass: "text-secondary",
        borderClass: "border-border-pixel",
        stars: "★★☆☆☆",
        label: "◇ UNCOMMON RARITY",
      };
    case "COMMON":
    default:
      return {
        badgeClass: "bg-rarity-common text-on-rarity-common",
        barClass: "bg-rarity-common",
        textClass: "text-surface-muted",
        borderClass: "border-border-pixel",
        stars: "★☆☆☆☆",
        label: "● COMMON RARITY",
      };
  }
}

export function getTierFromPercent(percent: number): RarityTier {
  if (percent >= 97.0) return "LEGENDARY";
  if (percent >= 85.0) return "EPIC";
  if (percent >= 65.0) return "RARE";
  if (percent >= 40.0) return "UNCOMMON";
  return "COMMON";
}

export function formatDexNumber(dexNumber: number): string {
  return `#DEX-${String(dexNumber).padStart(4, "0")}`;
}
