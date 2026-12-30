"use client";
import Link from "next/link";
import { SHOPEE, wa, WA_SHOW } from "@/lib/data";
import { useLang } from "@/lib/i18n";
const FAQ = [
  { q: { id: "Bagaimana cara memesan?", en: "How do I order?" }, a: { id: "Kirim pesan WhatsApp berisi nama produk, jumlah, dan alamat. Admin membalas dengan harga, ongkir, dan cara bayar. Situs ini tidak menerima pembayaran.", en: "Send a WhatsApp message with the product, quantity and address. We reply with the price, shipping and how to pay. This site never takes payment." } },
  { q: { id: "Kenapa tidak semua harga ditulis?", en: "Why aren’t all prices shown?" }, a: { id: "Harga tergantung jumlah dan bisa berubah. Harga yang tampil di halaman produk adalah harga eceran di Shopee. Untuk harga hari ini atau jumlah besar, tanyakan lewat WhatsApp.", en: "Prices depend on quantity and can change. Any price on a product page is the retail price on Shopee. For today’s price or larger orders, ask on WhatsApp." } },
  { q: { id: "Apakah produknya halal?", en: "Are the products halal?" }, a: { id: "Ya, semua produk kami halal.", en: "Yes, all our products are halal." } },
  { q: { id: "Bisa lihat foto asli barangnya?", en: "Can I see real photos of the goods?" }, a: { id: "Bisa. Gambar rempah di situs ini ilustrasi. Sebutkan nama barangnya di WhatsApp, nanti kami kirim foto terbaru beserta ukuran dan stoknya.", en: "Yes. The spices on this site are illustrations. Tell us the item on WhatsApp and we’ll send recent photos with the sizes and stock." } },
  { q: { id: "Bisa kirim ke luar negeri?", en: "Do you ship abroad?" }, a: { id: "Kirim tujuan dan jumlahnya. Kami tanyakan ongkir dan apakah jasa kirim mau menerima barangnya. Izin masuk diputuskan bea cukai negara Anda, jadi pastikan aturannya sebelum membayar. Untuk dijual lagi, izin impor diurus pembeli.", en: "Send us the destination and quantity. We ask the carrier for a price and whether they accept the goods. Your customs authority decides on entry, so check its rules before paying. For resale, the buyer arranges import permits." } },
];
export default function Contact() {
  const { tx } = useLang();
  return (
    <section className="page wrap duo top">
      <div><h1>{tx({ id: "Tanya langsung saja", en: "Just ask us" })}</h1>
        <p className="lead">{tx({ id: "Semua pesanan diurus lewat WhatsApp.", en: "Every order is handled on WhatsApp." })}</p>
        <p className="big"><a href={wa(tx({ id: "Halo Bayhaqie Bumbu, saya mau tanya.", en: "Hello Bayhaqie Bumbu, I have a question." }))} target="_blank" rel="noopener noreferrer">{WA_SHOW}</a></p>
        <p><a href={SHOPEE} target="_blank" rel="noopener noreferrer">Shopee: duta_5910</a></p><p>{tx({ id: "Jakarta Timur, Indonesia", en: "East Jakarta, Indonesia" })}</p>
        <p><Link href="/ongkir">{tx({ id: "Cek ongkir dulu", en: "Check shipping first" })}</Link></p></div>
      <div className="faq">{FAQ.map((f, i) => <details key={f.q.en} open={i === 0}><summary>{tx(f.q)}</summary><p>{tx(f.a)}</p></details>)}</div>
    </section>
  );
}
