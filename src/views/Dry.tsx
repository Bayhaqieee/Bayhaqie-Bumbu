"use client";
import { useMemo, useRef, useState } from "react";
import { DRY, dryById, PARTS, type Part } from "@/lib/dry";
import { wa, waPhoto } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import { useKept } from "@/lib/kept";
import Link from "next/link";
import Num from "@/components/Num";
import Wall from "@/components/Wall";
export default function DryView() {
  const { tx, lang } = useLang();
  const [part, setPart] = useState<Part | "">("");
  const [pick, setPick] = useKept<{ id: string; kg: number }[]>("rempah", []);
  const list = useMemo(() => (part ? DRY.filter((s) => s.part === part) : DRY), [part]);
  const order = useRef<HTMLElement>(null);
  const flip = (id: string) => setPick((a) => (a.some((x) => x.id === id) ? a.filter((x) => x.id !== id) : [...a, { id, kg: 1 }]));
  const kg = (n: number) => n.toLocaleString(lang === "id" ? "id-ID" : "en-US", { maximumFractionDigits: 3 });
  const text = [tx({ id: "Halo Bayhaqie Bumbu, saya mau tanya harga rempah kering:", en: "Hello Bayhaqie Bumbu, I’d like prices for these dry spices:" }), ...pick.map((x) => `- ${tx(dryById(x.id)!.name)}${x.kg ? `, ${kg(x.kg)} kg` : ""}`)].join("\n");
  return (
    <>
      <section className="page wrap" style={{ paddingBottom: 0 }}>
        <h1>{tx({ id: "Rempah kering", en: "Dry spices" })}</h1>
        <p className="lead">{tx({ id: "Ketuk rempah yang Anda perlukan, isi beratnya, lalu kirim daftarnya ke WhatsApp. Mau lihat barangnya dulu? Minta foto aslinya di sana.", en: "Tap the spices you need, set the weight, and send the list on WhatsApp. Want to see the goods first? Ask us there for real photos." })}</p>
        <div className="chips" role="group" aria-label={tx({ id: "Bagian tanaman", en: "Plant part" })}>
          <button aria-pressed={!part} onClick={() => setPart("")}>{tx({ id: "Semua", en: "All" })}</button>
          {PARTS.map((k) => <button key={k.id} aria-pressed={part === k.id} onClick={() => setPart(k.id)}>{tx(k.name)}</button>)}
        </div>
      </section>
      <Wall list={list} picked={pick.map((x) => x.id)} onPick={flip} />
      <section className="page wrap picked" ref={order} aria-labelledby="pick-h">
        <h2 id="pick-h">{tx({ id: "Daftar Anda", en: "Your list" })}</h2>
        {pick.length ? (
          <div className="pick-list">
            {pick.map((x, i) => (
              <div key={x.id}><b>{tx(dryById(x.id)!.name)}</b>
                <label><Num max={1000} value={x.kg} aria-label={`${tx({ id: "Berat", en: "Weight" })} ${tx(dryById(x.id)!.name)}`} onValue={(v) => setPick((a) => a.map((y, n) => (n === i ? { ...y, kg: v } : y)))} /> kg</label>
                <button className="x" onClick={() => flip(x.id)} aria-label={`${tx({ id: "Hapus", en: "Remove" })} ${tx(dryById(x.id)!.name)}`}>×</button></div>
            ))}
            <a className="btn wa" href={wa(text)} target="_blank" rel="noopener noreferrer">{tx({ id: "Tanya harga di WhatsApp", en: "Ask the price on WhatsApp" })}</a> <Link className="btn line" href={`/ongkir?isi=${pick.map((x) => `${x.id}:${x.kg}`).join(",")}`}>{tx({ id: "Cek ongkir daftar ini", en: "Check shipping for this list" })}</Link>
          </div>
        ) : <p className="lead">{tx({ id: "Belum ada yang dipilih. Ketuk ubin rempah di atas.", en: "Nothing selected yet. Tap a spice tile above." })}</p>}
        <div className="see"><p><b>{tx({ id: "Mau lihat barang aslinya?", en: "Want to see the real thing?" })}</b> {tx({ id: "Gambar di atas ilustrasi. Chat kami untuk foto asli, ukuran kemasan, dan stoknya.", en: "The pictures above are illustrations. Chat with us for real photos, pack sizes and stock." })}</p>
          <a className="btn line" href={waPhoto(pick.map((x) => tx(dryById(x.id)!.name)), tx)} target="_blank" rel="noopener noreferrer">{tx({ id: "Minta foto asli", en: "Ask for real photos" })}</a></div>
      </section>
      {pick.length > 0 && <button className="btn pick-bar" onClick={() => order.current?.scrollIntoView({ behavior: "smooth" })}>{pick.length} {tx({ id: "rempah dipilih", en: pick.length > 1 ? "spices selected" : "spice selected" })}</button>}
    </>
  );
}
