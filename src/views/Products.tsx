"use client";
import { useState } from "react";
import { DISHES, KINDS, products, type Kind } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import Link from "next/link";
import Card from "@/components/Card";
export default function Products() {
  const { tx } = useLang();
  const [kind, setKind] = useState<Kind | "">("");
  const [dish, setDish] = useState("");
  const list = products.filter((p) => (!kind || p.kind === kind) && (!dish || p.dishes.includes(dish)));
  return (
    <section className="page wrap">
      <h1>{tx({ id: "Produk", en: "Products" })}</h1>
      <p className="lead">{tx({ id: "Sampulnya kami gambar sendiri. Arahkan kursor atau buka produknya untuk melihat foto asli, atau minta foto terbaru lewat WhatsApp. Asam kandis dijual tanpa merek, jadi sampulnya bergambar kulit buahnya.", en: "We drew the covers ourselves. Hover or open a product to see the real photo, or ask for recent ones on WhatsApp. Asam kandis is sold unbranded, so its cover shows the fruit rind." })}</p>
      <div className="filter">
        <div className="chips dark" role="group" aria-label={tx({ id: "Jenis", en: "Type" })}>
          <button aria-pressed={!kind} onClick={() => setKind("")}>{tx({ id: "Semua", en: "All" })}</button>
          {KINDS.map((k) => <button key={k.id} aria-pressed={kind === k.id} onClick={() => setKind(k.id)}>{tx(k.name)}</button>)}
        </div>
        <label>{tx({ id: "Untuk masakan", en: "For the dish" })}<select value={dish} onChange={(e) => setDish(e.target.value)}><option value="">{tx({ id: "Semua masakan", en: "Any dish" })}</option>{DISHES.map((d) => <option key={d.id} value={d.id}>{tx(d.name)}</option>)}</select></label>
      </div>
      {list.length ? <div className="grid">{list.map((p) => <Card key={p.id} p={p} />)}{list.length === products.length && <Link href="/rempah" className="card more"><span className="pic"><b>18</b><span>{tx({ id: "rempah kering, dijual per berat", en: "dry spices, sold by weight" })}</span><i aria-hidden="true">→</i></span></Link>}</div> : <p className="lead" role="status">{tx({ id: "Tidak ada produk untuk pilihan ini. Coba jenis atau masakan lain.", en: "Nothing matches both filters. Try another type or dish." })}</p>}
    </section>
  );
}
