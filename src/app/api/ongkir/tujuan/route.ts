import { NextResponse, type NextRequest } from "next/server";
import { allow, ipOf } from "@/lib/server/limit";
import { rajaOngkirEnv } from "@/lib/server/env";
import { places } from "@/lib/server/rajaongkir";

export async function GET(req: NextRequest) {
  if (!rajaOngkirEnv()?.origin) return NextResponse.json({ on: false, places: [] });
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase().slice(0, 60);
  if (q.length < 3) return NextResponse.json({ on: true, places: [] });
  if (!allow(`ongkir:${ipOf(req.headers)}`, 30, 600_000)) return NextResponse.json({ on: true, places: [], error: true }, { status: 429 });
  try { return NextResponse.json({ on: true, places: await places(q) }); } catch { return NextResponse.json({ on: true, places: [], error: true }); }
}
