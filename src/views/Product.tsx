"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { byId, DISHES, products, recipes, SHOPEE, wa, waPhoto } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import Calculator from "@/components/Calculator";
import Card from "@/components/Card";
import Etiket from "@/components/Etiket";
export interface Live { price: number; stock: number; url: string }
export default function ProductView({ id, live }: { id: string; live?: Live | null }) {
  const p = byId(id)!;
  const { tx } = useLang();
  const [pic, setPic] = useState(0);
  const lab = useRef<HTMLDivElement>(null);
  const recipe = recipes.find((r) => r.product === id);
  const near = products.filter((x) => x.id !== id && x.dishes.some((d) => p.dishes.includes(d))).slice(0, 4);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => { gsap.from(lab.current, { y: 60, autoAlpha: 0, duration: 0.9, ease: "power4.out" }); gsap.from(".e-emblem", { scale: 0.4, rotation: -30, transformOrigin: "50% 50%", duration: 0.9, delay: 0.1, ease: "back.out(1.6)" }); }, lab);
    return () => ctx.revert();
  }, []);
  const facts: [string, string][] = [];
  if (p.grams) facts.push([tx({ id: "Isi", en: "Net weight" }), p.grams >= 1000 ? `${p.grams / 1000} kg` : `${p.grams} g`]);
  if (p.pack) facts.push([tx({ id: "Kemasan", en: "Pack" }), tx(p.pack)]);
  if (p.maker) facts.push([p.packed ? tx({ id: "Dikemas oleh", en: "Packed by" }) : tx({ id: "Dibuat oleh", en: "Made by" }), p.maker]);
  if (p.marks) facts.push([tx({ id: "Di kemasan", en: "On the pack" }), tx(p.marks)]);
  if (p.composition) facts.push([tx({ id: "Komposisi", en: "Ingredients" }), tx(p.composition)]);
  facts.push([tx({ id: "Cocok untuk", en: "Good for" }), p.dishes.map((d) => tx(DISHES.find((x) => x.id === d)!.name)).join(", ")]);
  return (
    <>
      <section className="prod">
        <div className="wrap prod-in">
          <div className="prod-label" ref={lab}><Etiket product={p} /></div>
          <div className="prod-say">
            <Link className="back-link" href="/produk">← {tx({ id: "Semua produk", en: "All products" })}</Link>
            <h1>{p.name}</h1><p className="lead">{tx(p.what)}</p><p>{tx(p.about)}</p>
            {live && live.price > 0 && <p className="live"><b>Rp{live.price.toLocaleString("id-ID")}</b> {live.stock > 0 ? tx({ id: "di Shopee, stok tersedia", en: "on Shopee, in stock" }) : tx({ id: "di Shopee, stok sedang habis", en: "on Shopee, out of stock right now" })}</p>}
            <div className="cta">
              <a className="btn wa" href={wa(tx({ id: `Halo Bayhaqie Bumbu, saya mau tanya harga dan stok ${p.name}.`, en: `Hello Bayhaqie Bumbu, could you tell me the price and stock of ${p.name}?` }))} target="_blank" rel="noopener noreferrer">{tx({ id: "Tanya harga di WhatsApp", en: "Ask the price on WhatsApp" })}</a>
              <a className="btn line" href={live?.url ?? SHOPEE} target="_blank" rel="noopener noreferrer">{tx({ id: "Buka toko Shopee", en: "Open our Shopee store" })}</a>
            </div>
            <p className="ask-photo">{tx({ id: "Mau lihat barang terbarunya?", en: "Want to see the current stock?" })} <a href={waPhoto([p.name], tx)} target="_blank" rel="noopener noreferrer">{tx({ id: "Minta foto asli", en: "Ask for real photos" })}</a></p>
          </div>
        </div>
      </section>
      <section className="wrap prod-more">
        <div>
          <div className="photo"><Image src={p.images[pic]} alt={`${tx({ id: "Foto asli", en: "Photo of" })} ${p.name}`} fill sizes="(max-width:800px) 95vw, 560px" priority /></div>
          {p.images.length > 1 && <div className="thumbs">{p.images.map((s, i) => <button key={s} aria-pressed={i === pic} onClick={() => setPic(i)} aria-label={`${tx({ id: "Foto", en: "Photo" })} ${i + 1}`}><Image src={s} alt="" width={96} height={96} /></button>)}</div>}
        </div>
        <div>
          <h2>{tx({ id: "Cara pakai", en: "How to use it" })}</h2><p>{tx(p.use)}</p>
          {recipe && <p><Link href={`/resep#${recipe.id}`}>{tx({ id: "Lihat resep lengkapnya", en: "See the full recipe" })}</Link></p>}
          <dl>{facts.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        </div>
      </section>
      <section className="ship light"><div className="wrap"><h2>{tx({ id: "Cek ongkirnya", en: "Check the shipping" })}</h2><Calculator start={id} /></div></section>
      {near.length > 0 && <section className="wrap page"><h2>{tx({ id: "Untuk masakan yang sama", en: "For the same dishes" })}</h2><div className="grid">{near.map((x) => <Card key={x.id} p={x} />)}</div></section>}
    </>
  );
}
