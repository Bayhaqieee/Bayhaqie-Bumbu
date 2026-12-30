import { NextResponse, type NextRequest } from "next/server";
import { ownerEnv } from "@/lib/server/env";
import { allow, forget, ipOf } from "@/lib/server/limit";
import { openSession, same } from "@/lib/server/session";

/* Batas percobaan per server. Kata sandi minimal 12 karakter tetap menjadi pengaman utamanya. */
export async function POST(req: NextRequest) {
  const env = ownerEnv(); if (!env) return NextResponse.json({ error: "Kata sandi dasbor belum diatur di server." }, { status: 503 });
  const key = `masuk:${ipOf(req.headers)}`;
  if (!allow(key, 5, 900_000)) // dicatat sebelum isi permintaan dibaca, supaya permintaan serentak ikut terhitung
    return NextResponse.json({ error: "Terlalu banyak percobaan. Coba lagi 15 menit lagi." }, { status: 429 });
  const body = await req.json().catch(() => null) as { password?: unknown } | null, given = typeof body?.password === "string" ? body.password.slice(0, 200) : "";
  if (!env.passwords.some((p) => same(given, p))) return NextResponse.json({ error: "Kata sandi salah." }, { status: 401 });
  forget(key); await openSession(); return NextResponse.json({ ok: true });
}
