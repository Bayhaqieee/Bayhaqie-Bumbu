"use client";
import { useState } from "react";
import { products, wa, waPhoto } from "@/lib/data";
import { DRY } from "@/lib/dry";
import { useLang, type Bi } from "@/lib/i18n";
import { useKept } from "@/lib/kept";
const TYPES: Bi[] = [{ id: "Warung atau toko", en: "Shop or grocer" }, { id: "Restoran atau katering", en: "Restaurant or caterer" }, { id: "Importir atau distributor", en: "Importer or distributor" }, { id: "Dapur rumah", en: "Home kitchen" }];
const PATH: { h: Bi; p: Bi }[] = [
  { h: { id: "Kirim permintaan", en: "Send your request" }, p: { id: "Produk, jumlah, dan kota tujuan.", en: "Products, quantity and destination." } },
  { h: { id: "Kami cek ongkirnya", en: "We check the shipping" }, p: { id: "Paket kecil lewat kurir, jumlah besar ke luar negeri lewat forwarder.", en: "Small parcels go by courier, larger loads abroad through a freight forwarder." } },
  { h: { id: "Setuju dulu, baru kirim", en: "Agree first, then we ship" }, p: { id: "Anda menerima harga barang dan ongkir. Pajak dan izin impor diurus penerima.", en: "You get the price and shipping cost. The receiver handles import tax and permits." } },
];
export default function Wholesale() {
  const { tx } = useLang();
  const [f, setF] = useKept("grosir", { type: 0, place: "", pick: [] as string[], qty: "", resale: false });
  const [tab, setTab] = useState(0);
  const tabs = [{ name: tx({ id: "Produk kemasan", en: "Packed products" }), list: products.map((p) => ({ id: p.id, name: p.name })) }, { name: tx({ id: "Rempah kering", en: "Dry spices" }), list: DRY.map((d) => ({ id: d.id, name: tx(d.name) })) }];
  const flip = (id: string) => setF((s) => ({ ...s, pick: s.pick.includes(id) ? s.pick.filter((x) => x !== id) : [...s.pick, id] }));
  const names = f.pick.map((i) => products.find((p) => p.id === i)?.name ?? tx(DRY.find((d) => d.id === i)!.name));
  const msg = [tx({ id: "Halo Bayhaqie Bumbu, saya mau minta penawaran grosir.", en: "Hello Bayhaqie Bumbu, I’d like a wholesale quote." }), `${tx({ id: "Usaha", en: "Buyer" })}: ${tx(TYPES[f.type])}`, `${tx({ id: "Tujuan", en: "Destination" })}: ${f.place || "-"}`, `${tx({ id: "Produk", en: "Products" })}: ${names.join(", ") || "-"}`, `${tx({ id: "Jumlah", en: "Quantity" })}: ${f.qty || "-"}`, f.resale ? tx({ id: "Untuk dijual lagi.", en: "For resale." }) : ""].filter(Boolean).join("\n");
  return (
    <section className="page wrap duo top bulk">
      <div>
        <h1>{tx({ id: "Beli grosir", en: "Buy in bulk" })}</h1>
        <p className="lead">{tx({ id: "Untuk warung, restoran, dan pembeli luar negeri.", en: "For shops, restaurants and buyers abroad." })}</p>
        <ol>{PATH.map((s) => <li key={s.h.en}><h2>{tx(s.h)}</h2><p>{tx(s.p)}</p></li>)}</ol>
      </div>
      <form className="ask-form" onSubmit={(e) => e.preventDefault()}>
        <div className="two">
          <label>{tx({ id: "Anda membeli untuk", en: "You’re buying for" })}<select value={f.type} onChange={(e) => setF({ ...f, type: +e.target.value })}>{TYPES.map((t, i) => <option key={t.en} value={i}>{tx(t)}</option>)}</select></label>
          <label>{tx({ id: "Kota dan negara", en: "City and country" })}<input maxLength={100} value={f.place} onChange={(e) => setF({ ...f, place: e.target.value })} autoComplete="off" /></label>
        </div>
        <fieldset><legend>{tx({ id: "Produk", en: "Products" })}</legend>
          <div className="seg">{tabs.map((t, i) => { const n = t.list.filter((x) => f.pick.includes(x.id)).length; return <button type="button" key={i} aria-pressed={tab === i} onClick={() => setTab(i)}>{t.name}{n > 0 && ` (${n})`}</button>; })}</div>
          <div className="picks">{tabs[tab].list.map((x) => <label key={x.id}><input type="checkbox" checked={f.pick.includes(x.id)} onChange={() => flip(x.id)} />{x.name}</label>)}</div>
        </fieldset>
        <div className="two end">
          <label>{tx({ id: "Perkiraan jumlah", en: "Rough quantity" })}<input maxLength={100} value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value })} placeholder={tx({ id: "20 pak per bulan", en: "20 packs a month" })} /></label>
          <label className="tick"><input type="checkbox" checked={f.resale} onChange={(e) => setF({ ...f, resale: e.target.checked })} />{tx({ id: "Untuk dijual lagi", en: "This is for resale" })}</label>
        </div>
        <a className="btn wa" href={wa(msg)} target="_blank" rel="noopener noreferrer">{tx({ id: "Minta penawaran di WhatsApp", en: "Request a quote on WhatsApp" })}</a>
        <p className="ask-photo">{tx({ id: "Mau lihat barangnya dulu?", en: "Want to see the goods first?" })} <a href={waPhoto(names, tx)} target="_blank" rel="noopener noreferrer">{tx({ id: "Minta foto asli", en: "Ask for real photos" })}</a></p>
      </form>
    </section>
  );
}
