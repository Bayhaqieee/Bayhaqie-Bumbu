import "server-only";
import { dbEnv } from "./env";

/* Supabase lewat REST biasa. Kuncinya service role, jadi berkas ini hanya boleh dipakai di server. */
const PAGE = 1000;
async function call(path: string, init: RequestInit = {}) {
  const env = dbEnv(); if (!env) throw new Error("Basis data belum diatur");
  const r = await fetch(`${env.url}/rest/v1/${path}`, { ...(init.next ? {} : { cache: "no-store" as const }), ...init, signal: AbortSignal.timeout(15_000), headers: { apikey: env.key, Authorization: `Bearer ${env.key}`, "Content-Type": "application/json", ...init.headers } });
  if (!r.ok) throw new Error(`Basis data menolak ${path.split("?")[0]} (${r.status})`);
  return r;
}
export const db = {
  /** Semua baris, diambil per 1000. query wajib memuat order supaya halamannya tidak tumpang tindih. */
  async all<T>(table: string, query: string): Promise<T[]> {
    const out: T[] = [];
    for (let at = 0; ; at += PAGE) {
      const rows = (await (await call(`${table}?${query}&limit=${PAGE}&offset=${at}`)).json()) as T[];
      out.push(...rows); if (rows.length < PAGE) return out;
    }
  },
  /** cacheFor (detik) dipakai halaman statis; tanpa itu datanya selalu dibaca baru. */
  async some<T>(table: string, query: string, cacheFor?: number): Promise<T[]> { return (await call(`${table}?${query}`, cacheFor ? { next: { revalidate: cacheFor } } : {})).json(); },
  async upsert(table: string, rows: object[], key: string) {
    for (let i = 0; i < rows.length; i += 500) await call(`${table}?on_conflict=${key}`, { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(rows.slice(i, i + 500)) });
  },
  async patch(table: string, query: string, row: object): Promise<number> {
    return ((await (await call(`${table}?${query}`, { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify(row) })).json()) as unknown[]).length;
  },
  async remove(table: string, query: string) { await call(`${table}?${query}`, { method: "DELETE" }); },
};
export type Db = typeof db;
