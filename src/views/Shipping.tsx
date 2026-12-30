"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Calculator, { known, type Pick } from "@/components/Calculator";
import { useLang } from "@/lib/i18n";

/** Daftar dari halaman rempah: ?isi=ketumbar:2.5,pala:1 (kilogram) */
const read = (v: string | null): Pick[] => [...new Map((v ?? "").split(",").slice(0, 40).map((x) => x.split(":")).filter(([id]) => known(id)).map(([id, kg]) => [id, { id, qty: 1, kg: kg && Number.isFinite(+kg) ? Math.min(1000, Math.max(0, +kg)) : 1 }])).values()];
function Filled() { const isi = useSearchParams().get("isi"); return <Calculator key={isi} full picks={read(isi)} />; }
export default function Shipping() {
  const { tx } = useLang();
  return (
    <section className="ship light page-ship"><div className="wrap">
      <h1>{tx({ id: "Cek ongkir dari Jakarta", en: "Shipping from Jakarta" })}</h1>
      <p className="lead">{tx({ id: "Pilih tujuan dan isi jumlahnya. Hasilnya bisa langsung dikirim ke WhatsApp supaya Anda tidak perlu mengetik ulang.", en: "Choose where it’s going and how much you need. Send the result straight to WhatsApp, no retyping." })}</p>
      <Suspense fallback={<Calculator full />}><Filled /></Suspense>
    </div></section>
  );
}
