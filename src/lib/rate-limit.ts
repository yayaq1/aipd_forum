const buckets = new Map<string, number[]>();

/**
 * Best-effort in-memory limiter (per server instance). Pair with honeypot + validation;
 * add Upstash/Vercel KV in production if you need strict cross-instance limits.
 */
export function rateLimit(
  key: string,
  max: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const stamps = buckets.get(key) ?? [];
  const fresh = stamps.filter((t) => now - t < windowMs);
  if (fresh.length >= max) return false;
  fresh.push(now);
  buckets.set(key, fresh);
  // Trim huge maps occasionally
  if (buckets.size > 50_000) buckets.clear();
  return true;
}
