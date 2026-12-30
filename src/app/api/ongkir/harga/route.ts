import { NextResponse, type NextRequest } from "next/server";
import { allow, ipOf } from "@/lib/server/limit";
import { domesticRates, worldRates } from "@/lib/server/rajaongkir";
import { COUNTRIES, PARCEL_MAX } from "@/lib/shipping";

/** ?kg=3&tujuan=123 untuk dalam negeri, ?kg=3&negara=MY untuk luar negeri */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams, kg = Math.ceil(Number(q.get("kg"))), to = Number(q.get("tujuan")), land = COUNTRIES.find((c) => c.id === q.get("negara"));
  if (!(kg >= 1 && kg <= (land ? PARCEL_MAX : 300)) || (!land && !(Number.isInteger(to) && to > 0))) return NextResponse.json({ rates: [] }, { status: 400 });
  if (!allow(`ongkir:${ipOf(req.headers)}`, 30, 600_000)) return NextResponse.json({ rates: [], error: true }, { status: 429 });
  try { return NextResponse.json({ rates: land ? await worldRates(land.name.en, kg) : await domesticRates(to, kg) }); } catch { return NextResponse.json({ rates: [], error: true }); }
}
