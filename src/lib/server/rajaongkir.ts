import "server-only";
import { rajaOngkirEnv } from "./env";

/* RajaOngkir (Komerce). Jawaban disimpan sehari karena paket gratisnya dibatasi 100 cek per hari. */
const BASE = "https://rajaongkir.komerce.id/api/v1", DAY = 86400;
export interface Place { id: number; label: string }
export interface Rate { name: string; service: string; cost: number; etd: string }
/* Jawaban, termasuk "tidak ditemukan", juga diingat di sini. Jadi saat kuota habis, yang sudah pernah ditanyakan tetap terjawab. */
const kept = new Map<string, { until: number; data: unknown[] }>(); let restUntil = 0;
async function call<T>(path: string, init: RequestInit = {}): Promise<T[]> {
  const env = rajaOngkirEnv(); if (!env) return [];
  const now = Date.now(), key = path + (init.body ?? "");
  const keep = (data: T[]) => { if (kept.size > 2000) kept.clear(); kept.set(key, { until: now + DAY * 1000, data }); return data; }, old = kept.get(key);
  if (old && old.until > now) return old.data as T[];
  if (restUntil > now) throw new Error("RajaOngkir: kuota habis");
  const r = await fetch(`${BASE}/${path}`, { ...init, headers: { key: env.key, ...init.headers }, signal: AbortSignal.timeout(8000), cache: "force-cache", next: { revalidate: DAY } });
  if (r.status === 404) return keep([]);
  if (r.status === 429) restUntil = now + 1800_000;
  if (!r.ok) throw new Error(`RajaOngkir ${r.status}`);
  const j = (await r.json()) as { data?: T[] | null }; return keep(Array.isArray(j.data) ? j.data : []);
}
export async function places(q: string): Promise<Place[]> {
  return (await call<{ id: number; label: string }>(`destination/domestic-destination?${new URLSearchParams({ search: q, limit: "8", offset: "0" })}`)).map((x) => ({ id: x.id, label: x.label }));
}
interface RawRate { name: string; code: string; service: string; cost: number; etd?: string; currency?: string }
const tidy = (rows: RawRate[]): Rate[] => rows.filter((x, i) => x.cost > 0 && (!x.currency || x.currency === "IDR") && rows.findIndex((y) => y.name === x.name && y.service === x.service && y.cost === x.cost) === i).sort((a, b) => a.cost - b.cost).slice(0, 6).map((x) => ({ name: x.name, service: x.service, cost: x.cost, etd: (x.etd ?? "").replace(/\s*(days?|hari)\s*/i, "").trim() }));
const post = (path: string, form: Record<string, string>) => call<RawRate>(path, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(form).toString() });
export async function domesticRates(to: number, kg: number): Promise<Rate[]> {
  const env = rajaOngkirEnv(); if (!env?.origin) return [];
  return tidy(await post("calculate/domestic-cost", { origin: String(env.origin), destination: String(to), weight: String(kg * 1000), courier: "jne:jnt:sicepat:pos:tiki:anteraja:ninja:lion" }));
}
export async function worldRates(country: string, kg: number): Promise<Rate[]> {
  const env = rajaOngkirEnv(); if (!env?.origin) return [];
  const list = await call<{ country_id: number | string; country_name: string }>(`destination/international-destination?${new URLSearchParams({ search: country, limit: "10", offset: "0" })}`);
  const c = list.find((x) => x.country_name.toLowerCase() === country.toLowerCase()); if (!c) return [];
  return tidy(await post("calculate/international-cost", { origin: String(env.origin), destination: String(c.country_id), weight: String(kg * 1000), courier: "pos:jne:lion:ray:expedito" }));
}
