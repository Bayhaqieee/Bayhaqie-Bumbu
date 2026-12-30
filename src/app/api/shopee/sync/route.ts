import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { cronSecret } from "@/lib/server/env";
import { shopeeReady } from "@/lib/server/ready";
import { isOwner, same } from "@/lib/server/session";
import { needsOwner, ShopeeError } from "@/lib/server/shopee";
import { sync } from "@/lib/server/sync";

export const maxDuration = 60;
async function run() {
  const s = shopeeReady(); if (!s) return NextResponse.json({ error: "Shopee atau basis data belum diatur." }, { status: 503 });
  try { const r = await sync(s.env, s.db, s.call); if (r.done) revalidatePath("/produk/[id]", "page"); return NextResponse.json(r); } catch (e) {
    console.error(e); const code = e instanceof ShopeeError ? e.code : "", api = e instanceof ShopeeError && e.api ? `, ${e.api}` : "";
    const lost = needsOwner(e), setup = /ip_undeclared|partner|error_sign|error_auth|permission/.test(code);
    return NextResponse.json({ lost, error: lost ? "Izin Shopee habis atau belum ada. Sambungkan lagi." : setup ? `Shopee menolak pengaturan aplikasinya (${code}${api}). Periksa kunci dan izin aplikasi di Shopee Open Platform.` : "Shopee belum bisa dihubungi. Coba lagi nanti." }, { status: 502 });
  }
}
/** Tombol di dasbor */
export async function POST() { return (await isOwner()) ? run() : NextResponse.json({ error: "Masuk dulu." }, { status: 401 }); }
/** Jadwal harian Vercel Cron, yang mengirim CRON_SECRET sebagai Bearer */
export async function GET(req: NextRequest) {
  const secret = cronSecret();
  return secret && same(req.headers.get("authorization") ?? "", `Bearer ${secret}`) ? run() : NextResponse.json({ error: "Tidak diizinkan." }, { status: 401 });
}
