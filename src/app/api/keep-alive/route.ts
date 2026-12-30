import { NextResponse } from "next/server";
import { isCron } from "@/lib/server/cron";
import { db } from "@/lib/server/db";

/*
 * Supabase menjeda proyek gratis yang basis datanya sepi selama seminggu. Jadwal harian ini membaca setiap tabel,
 * terpisah dari sinkronisasi Shopee, jadi basis data tetap aktif walau Shopee sedang gagal atau belum disambungkan.
 */
const TABLES = ["shopee_token", "shopee_state", "shopee_order", "shopee_product", "shopee_return"];
export async function GET(req: Request) {
  if (!isCron(req)) return NextResponse.json({ error: "Tidak diizinkan." }, { status: 401 });
  const all = await Promise.allSettled(TABLES.map((t) => db.some(t, "select=shop_id&limit=1")));
  const bad = all.flatMap((r) => (r.status === "rejected" ? [r.reason] : []));
  bad.forEach((e) => console.error(e));
  return NextResponse.json({ ok: !bad.length, read: all.length - bad.length }, { status: bad.length ? 503 : 200 });
}
