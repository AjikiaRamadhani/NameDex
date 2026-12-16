const PROFANITY_BLOCKLIST = new Set([
  "anjing",
  "anjir",
  "anjrit",
  "asu",
  "babi",
  "bajingan",
  "bangsat",
  "bego",
  "bodoh",
  "brengsek",
  "cok",
  "fuck",
  "goblok",
  "idiot",
  "jancok",
  "jancuk",
  "jembut",
  "kampret",
  "keparat",
  "kontol",
  "kunyuk",
  "lonte",
  "memek",
  "monyet",
  "ngentot",
  "pantek",
  "peju",
  "perek",
  "setan",
  "shit",
  "sialan",
  "tai",
  "tolol",
]);

export type NameValidationResult =
  | {
      ok: true;
      displayName: string;
      fullNameNormalized: string;
      slug: string;
      tokens: string[];
    }
  | {
      ok: false;
      code: "INVALID_INPUT" | "PROFANITY_DETECTED";
      error: string;
    };

function toTitleCase(word: string): string {
  if (!word) return "";
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

/**
 * Sanitizes and validates a full name according to NameDex MVP rules:
 * - Strips non-alphabetic characters (retaining letters and spaces)
 * - Normalizes whitespace
 * - Enforces 2–60 characters and 1–6 words
 * - Checks profanity filter
 */
export function sanitizeAndValidateName(rawInput: string): NameValidationResult {
  if (typeof rawInput !== "string") {
    return {
      ok: false,
      code: "INVALID_INPUT",
      error: "Nama harus berupa teks.",
    };
  }

  // Keep only ASCII letters and spaces, collapse multiple spaces
  const cleaned = rawInput
    .replace(/[^a-zA-Z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (cleaned.length < 2 || cleaned.length > 60) {
    return {
      ok: false,
      code: "INVALID_INPUT",
      error: "Nama harus terdiri dari 2 hingga 60 huruf alfabet.",
    };
  }

  const rawTokens = cleaned.split(" ").filter(Boolean);
  if (rawTokens.length < 1 || rawTokens.length > 6) {
    return {
      ok: false,
      code: "INVALID_INPUT",
      error: "Nama harus terdiri dari 1 hingga 6 kata.",
    };
  }

  const tokens = rawTokens.map((t) => t.toLowerCase());

  for (const token of tokens) {
    if (token.length < 2) {
      return {
        ok: false,
        code: "INVALID_INPUT",
        error: "Setiap kata nama minimal terdiri dari 2 huruf.",
      };
    }
    if (PROFANITY_BLOCKLIST.has(token)) {
      return {
        ok: false,
        code: "PROFANITY_DETECTED",
        error: "Input mengandung kata yang tidak pantas. Gunakan nama yang valid.",
      };
    }
  }

  const fullNameNormalized = tokens.join(" ");
  const displayName = tokens.map(toTitleCase).join(" ");
  const slug = tokens.join("-");

  return {
    ok: true,
    displayName,
    fullNameNormalized,
    slug,
    tokens,
  };
}
