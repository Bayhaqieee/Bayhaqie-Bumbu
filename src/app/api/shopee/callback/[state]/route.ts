import { NextResponse, type NextRequest } from "next/server";
import { siteUrl } from "@/lib/server/env";
import { shopeeReady } from "@/lib/server/ready";
import { isOwner, same } from "@/lib/server/session";
import { connectShop } from "@/lib/server/shopee";

export async function GET(req: NextRequest, { params }: { params: Promise<{ state: string }> }) {
  const back = (kabar: string) => { const r = NextResponse.redirect(`${siteUrl()}/dasbor?shopee=${kabar}`); r.cookies.delete({ name: "bumbu-shopee", path: "/api/shopee" }); return r; };
  const q = req.nextUrl.searchParams, s = shopeeReady(), state = req.cookies.get("bumbu-shopee")?.value;
  if (!(await isOwner()) || !s) return back("gagal");
  if (!state || !same(state, (await params).state)) return back("kedaluwarsa");
  // hanya toko yang tercatat di pengaturan yang boleh tersambung
  if (Number(q.get("shop_id")) !== s.env.shopId) return back("toko-lain");
  const code = q.get("code"); if (!code) return back("gagal");
  try { await connectShop(s.env, s.db, code); return back("tersambung"); } catch (e) { console.error(e); return back("gagal"); }
}
