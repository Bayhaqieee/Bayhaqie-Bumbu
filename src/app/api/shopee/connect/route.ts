import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { siteUrl } from "@/lib/server/env";
import { shopeeReady } from "@/lib/server/ready";
import { isOwner } from "@/lib/server/session";
import { authUrl } from "@/lib/server/shopee";

export async function GET() {
  const s = shopeeReady();
  if (!(await isOwner()) || !s) return NextResponse.redirect(`${siteUrl()}/dasbor`);
  const state = randomBytes(16).toString("hex"), r = NextResponse.redirect(authUrl(s.env, `${siteUrl()}/api/shopee/callback/${state}`));
  r.cookies.set("bumbu-shopee", state, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/api/shopee", maxAge: 900 });
  return r;
}
