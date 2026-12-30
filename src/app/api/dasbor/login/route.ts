import { NextResponse, type NextRequest } from "next/server";
import { ownerEnv } from "@/lib/server/env";
import { openSession, same } from "@/lib/server/session";

/* Batas percobaan per server. Kata sandi minimal 12 karakter tetap menjadi pengaman utamanya. */
const tries = new Map<string, { n: number; until: number }>();
export async function POST(req: NextRequest) {
  const env = ownerEnv(); if (!env) return NextResponse.json({ error: "Kata sandi dasbor belum diatur di server." }, { status: 503 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "lokal", now = Date.now(), t = tries.get(ip);
  if (t && t.until > now && t.n >= 5) return NextResponse.json({ error: "Terlalu banyak percobaan. Coba lagi 15 menit lagi." }, { status: 429 });
  const body = await req.json().catch(() => null) as { password?: unknown } | null, given = typeof body?.password === "string" ? body.password.slice(0, 200) : "";
  if (!env.passwords.some((p) => same(given, p))) {
    if (tries.size > 5000) tries.clear();
    tries.set(ip, { n: t && t.until > now ? t.n + 1 : 1, until: now + 900_000 });
    return NextResponse.json({ error: "Kata sandi salah." }, { status: 401 });
  }
  tries.delete(ip); await openSession(); return NextResponse.json({ ok: true });
}
