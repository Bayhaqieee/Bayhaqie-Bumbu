import "server-only";
import { createHmac } from "node:crypto";
import type { ShopeeEnv } from "./env";
import type { Db } from "./db";

/*
 * Klien kecil untuk Shopee Open API v2. Hanya membaca data; tidak ada panggilan yang mengubah toko.
 * Tanda tangan: HMAC-SHA256 dari partner_id + path + waktu (+ access_token + shop_id untuk data toko).
 */
export const sign = (key: string, ...parts: (string | number)[]) => createHmac("sha256", key).update(parts.join("")).digest("hex");
const secs = () => Math.floor(Date.now() / 1000);
export class ShopeeError extends Error { constructor(public code: string, message: string, public api = "") { super(`Shopee: ${code} ${message}`.trim()); } }
/* error_auth dipakai Shopee untuk banyak hal, termasuk "tidak punya izin untuk API ini", jadi pesannya ikut diperiksa. */
const tokenBad = (e: unknown) => e instanceof ShopeeError && (/acc?e+ss_token/.test(e.code) || (e.code === "error_auth" && /access.?token/i.test(e.message)));
/** Benar bila pemilik toko harus memberi izin lagi. */
export const needsOwner = (e: unknown) => e instanceof ShopeeError && e.code !== "token_busy" && (/not_connected|token|access_expired|no_link/.test(e.code) || (e.code === "error_auth" && /token/i.test(e.message)));

/** Benar bila aplikasinya tidak diberi izin untuk API ini. Izin tokonya sendiri masih berlaku. */
export const noAccess = (e: unknown) => e instanceof ShopeeError && !needsOwner(e) && (e.code === "error_auth" || /permission/i.test(e.code + e.message));

/** Halaman izin Shopee yang dibuka pemilik toko satu kali. */
export function authUrl(env: ShopeeEnv, redirect: string, now = secs()) {
  const path = "/api/v2/shop/auth_partner";
  return `${env.host}${path}?${new URLSearchParams({ partner_id: String(env.partnerId), timestamp: String(now), sign: sign(env.partnerKey, env.partnerId, path, now), redirect })}`;
}

interface Token { access_token: string; refresh_token: string; expire_in: number }
async function read<T>(r: Response, api = ""): Promise<T> {
  const j = (await r.json().catch(() => ({ error: `http_${r.status}`, message: "jawaban bukan JSON" }))) as { error?: string; message?: string; response?: unknown };
  if (j.error || !r.ok) throw new ShopeeError(j.error || `http_${r.status}`, j.message ?? "", api);
  return j as T;
}
async function tokenCall(env: ShopeeEnv, path: string, body: object): Promise<Token> {
  const t = secs();
  return read<Token>(await fetch(`${env.host}${path}?partner_id=${env.partnerId}&timestamp=${t}&sign=${sign(env.partnerKey, env.partnerId, path, t)}`, { method: "POST", cache: "no-store", signal: AbortSignal.timeout(20_000), headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, partner_id: env.partnerId, shop_id: env.shopId }) }));
}
const row = (env: ShopeeEnv, t: Token) => ({ shop_id: env.shopId, access_token: t.access_token, refresh_token: t.refresh_token, expires_at: new Date(Date.now() + t.expire_in * 1000).toISOString(), locked_until: new Date(0).toISOString() });
/** Token lama langsung hangus begitu yang baru terbit, jadi penyimpanannya diulang bila basis data sedang tersendat. */
async function keep(env: ShopeeEnv, db: Db, t: Token) {
  const saved = row(env, t);
  for (let i = 0; ; i++) try { return await db.upsert("shopee_token", [saved], "shop_id"); } catch (e) { if (i >= 2) throw e; await wait(500 * 2 ** i); }
}
export async function connectShop(env: ShopeeEnv, db: Db, code: string) {
  await keep(env, db, await tokenCall(env, "/api/v2/auth/token/get", { code }));
}

type Saved = { access_token: string; refresh_token: string; expires_at: string };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Refresh token Shopee sekali pakai, jadi hanya satu proses yang boleh memperbaruinya. Yang lain menunggu hasilnya. */
export async function accessToken(env: ShopeeEnv, db: Db, force = false): Promise<string> {
  const where = `shop_id=eq.${env.shopId}`, get = async () => (await db.some<Saved>("shopee_token", `select=access_token,refresh_token,expires_at&${where}`))[0];
  let t = await get(); if (!t) throw new ShopeeError("not_connected", "Toko belum disambungkan");
  const stale = t.access_token, fresh = (x: Saved) => Date.parse(x.expires_at) > Date.now() + 300_000 && !(force && x.access_token === stale);
  for (let i = 0; i < 8; i++) {
    if (fresh(t)) return t.access_token;
    const now = new Date();
    if (await db.patch("shopee_token", `${where}&locked_until=lt.${now.toISOString()}`, { locked_until: new Date(+now + 30_000).toISOString() })) {
      t = (await get())!; if (fresh(t)) { await db.patch("shopee_token", where, { locked_until: new Date(0).toISOString() }); return t.access_token; }
      let n: Token;
      // kalau ditolak, kuncinya dilepas supaya percobaan berikutnya langsung mendapat jawaban yang sebenarnya
      try { n = await tokenCall(env, "/api/v2/auth/access_token/get", { refresh_token: t.refresh_token }); } catch (e) { await db.patch("shopee_token", where, { locked_until: new Date(0).toISOString() }).catch(() => 0); throw e; }
      await keep(env, db, n);
      return n.access_token;
    }
    await wait(1000); t = (await get())!;
  }
  throw new ShopeeError("token_busy", "Pembaruan token masih berjalan, coba lagi sebentar");
}

export type Call = <T>(path: string, params?: Record<string, string | number>, body?: object) => Promise<T>;
export function shopCall(env: ShopeeEnv, db: Db): Call {
  let token = "";
  const once = async <T>(name: string, params: Record<string, string | number>, body?: object) => {
    const path = `/api/v2/${name}`, t = secs();
    const q = new URLSearchParams({ partner_id: String(env.partnerId), timestamp: String(t), access_token: token, shop_id: String(env.shopId), sign: sign(env.partnerKey, env.partnerId, path, t, token, env.shopId) });
    for (const [k, v] of Object.entries(params)) q.set(k, String(v));
    return read<{ response: T }>(await fetch(`${env.host}${path}?${q}`, { cache: "no-store", signal: AbortSignal.timeout(15_000), method: body ? "POST" : "GET", ...(body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }) }), name);
  };
  return async <T>(name: string, params: Record<string, string | number> = {}, body?: object) => {
    token ||= await accessToken(env, db);
    let renewed = false;
    for (let i = 0; ; i++) {
      // Shopee menulis salah satu kodenya "invalid_acceess_token", dengan huruf e ganda
      try { const j = await once<T>(name, params, body); return j.response ?? (j as unknown as T); } catch (e) {
        const code = e instanceof ShopeeError ? e.code : e instanceof Error && e.name === "TimeoutError" ? "timeout" : "";
        if (i >= 2 || (i && code === "timeout")) throw e;
        if (tokenBad(e)) { if (renewed) throw e; renewed = true; token = await accessToken(env, db, true); }
        else if (/timeout|network|busy|limit|http_429|http_5|inner|server/.test(code)) await wait(800 * 2 ** i);
        else throw e;
      }
    }
  };
}
