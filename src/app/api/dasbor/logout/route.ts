import { NextResponse } from "next/server";
import { closeSession } from "@/lib/server/session";
export async function POST() { await closeSession(); return NextResponse.json({ ok: true }); }
