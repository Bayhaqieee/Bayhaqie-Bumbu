import type { Metadata } from "next";
import { jakartaDay } from "@/lib/dash";
import { sampleData } from "@/lib/sample";
import View from "@/views/Dashboard";

/* Baru data contoh. Data toko menyusul setelah ada login pemilik. */
export const metadata: Metadata = { title: "Dasbor usaha", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default function Page() { const today = jakartaDay(new Date()); return <View mode="contoh" data={sampleData(today)} today={today} />; }
