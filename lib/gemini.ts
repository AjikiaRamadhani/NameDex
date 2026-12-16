import { GoogleGenAI, Type } from "@google/genai";
import type { AiAnalysis, RarityTier, WordStat } from "@/lib/types";

const SYSTEM_INSTRUCTION = `Kamu adalah arsiparis ahli etimologi Nusantara & penjaga terminal RPG 8-bit NameDex.
Tugasmu membedah asal bahasa, arti harfiah, dan filosofi mendalam dari setiap kata penyusun nama Indonesia dengan gaya yang hangat, puitis, berwibawa, namun tetap ringkas dan mudah dipahami.

Aturan ketat:
1. Untuk setiap kata pada input, isi:
   - word: kata nama (Title Case, sesuai urutan input)
   - originTag: asal bahasa/budaya maksimal 2 kata (contoh: "Jawa / Sansekerta", "Arab", "Sunda", "Persia", "Nusantara", "Serapan Modern")
   - literalMeaning: arti harfiah singkat 2–4 kata dalam Bahasa Indonesia
   - philosophy: 2–3 kalimat penjelasan makna filosofis dan karakter dari kata tersebut
2. grandPhilosophy: 2–3 kalimat rangkuman doa, harapan, dan keselarasan makna dari keseluruhan rangkaian nama.
3. rpgFlavorText: 1 kalimat tagline epik bergaya RPG maksimal 12 kata (dalam Bahasa Indonesia atau campuran istilah RPG ringan) untuk dicetak di Trading Card 9:16.`;

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    words: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          word: { type: Type.STRING },
          originTag: { type: Type.STRING },
          literalMeaning: { type: Type.STRING },
          philosophy: { type: Type.STRING },
        },
        required: ["word", "originTag", "literalMeaning", "philosophy"],
      },
    },
    grandPhilosophy: { type: Type.STRING },
    rpgFlavorText: { type: Type.STRING },
  },
  required: ["words", "grandPhilosophy", "rpgFlavorText"],
};

export async function analyzeNameWithGemini(params: {
  displayName: string;
  rarityScore: number;
  rarityTier: RarityTier;
  wordStats: WordStat[];
}): Promise<AiAnalysis> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in .env");
  }

  const ai = new GoogleGenAI({ apiKey });

  const wordListSummary = params.wordStats
    .map((w) => `- ${w.word} (kelangkaan: ${w.rarityPercent}%)`)
    .join("\n");

  const prompt = `Analisis nama lengkap berikut:
Nama: "${params.displayName}"
Skor Kelangkaan Total: ${params.rarityScore}/100 (Tier: ${params.rarityTier})
Daftar kata penyusun (${params.wordStats.length} kata):
${wordListSummary}

Pastikan jumlah elemen dalam array "words" tepat ${params.wordStats.length} sesuai urutan kata di atas.`;

  const models = ["gemini-3.5-flash-lite", "gemini-3.5-flash"];
  let lastError: unknown;

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema,
          temperature: 0.7,
        },
      });

      const text = response.text;
      if (!text) {
        throw new Error(`Empty response from ${model}`);
      }

      const parsed = JSON.parse(text) as AiAnalysis;
      if (!Array.isArray(parsed.words) || !parsed.grandPhilosophy || !parsed.rpgFlavorText) {
        throw new Error(`Malformed JSON schema from ${model}`);
      }

      return parsed;
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Failed to analyze name with Gemini API");
}
