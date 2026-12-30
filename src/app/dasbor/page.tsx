import type { Metadata } from "next";
import { jakartaDay, type DashData } from "@/lib/dash";
import { sampleData } from "@/lib/sample";
import { missingEnv, ownerEnv, sandboxOn } from "@/lib/server/env";
import { loadDash } from "@/lib/server/ready";
import { isOwner } from "@/lib/server/session";
import View, { type Mode } from "@/views/Dashboard";

export const metadata: Metadata = { title: "Dasbor usaha", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Data toko hanya dibaca setelah login terbukti sah. Tanpa pengaturan, yang tampil hanya data contoh. */
export default async function Page({ searchParams }: { searchParams: Promise<{ shopee?: string }> }) {
  const today = jakartaDay(new Date()), news = (await searchParams).shopee;
  let mode: Mode = "contoh", data: DashData | null = null;
  if (ownerEnv()) {
    if (!(await isOwner())) mode = "masuk";
    else try { data = await loadDash(); mode = data ? "siap" : "sambung"; } catch (e) { console.error(e); mode = "rusak"; }
  }
  const hours = data?.syncedAt ? (new Date().getTime() - Date.parse(data.syncedAt)) / 36e5 : 0;
  if (mode === "contoh" || mode === "sambung") data = sampleData(today);
  return <View mode={mode} data={data} today={today} news={news} trial={(mode === "siap" || mode === "sambung") && sandboxOn()} missing={mode === "sambung" ? missingEnv() : []} late={mode === "siap" && hours > 36 ? Math.round(hours / 24) : 0} />;
}
