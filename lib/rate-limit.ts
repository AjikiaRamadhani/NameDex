interface RateLimitEntry {
  timestamps: number[];
}

const ipStore = new Map<string, RateLimitEntry>();

const WINDOW_MS = 60_000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 15;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Simple in-memory sliding-window IP rate limiter (max 15 scans/minute).
 */
export function checkRateLimit(ip: string): RateLimitResult {
  const now = Date.now();
  const windowStart = now - WINDOW_MS;

  // Periodic cleanup if map grows large
  if (ipStore.size > 2000) {
    for (const [key, entry] of ipStore.entries()) {
      const active = entry.timestamps.filter((ts) => ts > windowStart);
      if (active.length === 0) {
        ipStore.delete(key);
      } else {
        entry.timestamps = active;
      }
    }
  }

  const entry = ipStore.get(ip) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => ts > windowStart);

  if (entry.timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = entry.timestamps[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000));
    ipStore.set(ip, entry);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  entry.timestamps.push(now);
  ipStore.set(ip, entry);

  return {
    allowed: true,
    remaining: MAX_REQUESTS_PER_WINDOW - entry.timestamps.length,
    retryAfterSeconds: 0,
  };
}
