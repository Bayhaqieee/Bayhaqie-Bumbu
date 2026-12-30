import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { ownerEnv } from "./env";

const COOKIE = "bumbu-pemilik", DAYS = 14;
const mac = (secret: string, text: string) => createHmac("sha256", secret).update(text).digest("hex");
export const same = (a: string, b: string) => timingSafeEqual(createHmac("sha256", "banding").update(a).digest(), createHmac("sha256", "banding").update(b).digest());

/** Tanda tangan ikut memakai kata sandi, jadi mengganti salah satu kata sandi langsung mengeluarkan semua sesi lama. */
export const makeToken = (env: { passwords: string[]; secret: string }, until: number) => `${until}.${mac(env.secret, `${until}.${env.passwords.join("\n")}`)}`;
export const checkToken = (env: { passwords: string[]; secret: string }, token: string, now = Date.now()) => {
  const [until, sig] = token.split(".");
  return !!sig && Number(until) > now && same(sig, mac(env.secret, `${until}.${env.passwords.join("\n")}`));
};

export async function isOwner() {
  const env = ownerEnv(), token = (await cookies()).get(COOKIE)?.value;
  return !!env && !!token && checkToken(env, token);
}
export async function openSession() {
  const env = ownerEnv(); if (!env) return;
  (await cookies()).set(COOKIE, makeToken(env, Date.now() + DAYS * 864e5), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: DAYS * 86400 });
}
export async function closeSession() { (await cookies()).delete(COOKIE); }
