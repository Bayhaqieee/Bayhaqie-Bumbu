import "server-only";

/* Pembatas sederhana di memori, jadi hitungannya per server. Cukup untuk menahan pemakaian berulang dari satu alamat. */
const seen = new Map<string, { n: number; until: number }>();
export const ipOf = (h: Headers) => h.get("x-forwarded-for")?.split(",")[0].trim() || "lokal";
/** Mencatat satu percobaan, lalu menjawab apakah masih boleh. */
export function allow(key: string, max: number, ms: number, now = Date.now()) {
  if (seen.size > 5000) for (const [k, v] of seen) if (v.until <= now) seen.delete(k);
  const t = seen.get(key), next = t && t.until > now ? { n: t.n + 1, until: t.until } : { n: 1, until: now + ms };
  seen.set(key, next); return next.n <= max;
}
export const forget = (key: string) => { seen.delete(key); };
