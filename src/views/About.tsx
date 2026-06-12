"use client";
import Image from "next/image";
import Link from "next/link";
import { products } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import Etiket from "@/components/Etiket";
export default function About() {
  const { tx } = useLang();
  const makers = [...new Set(products.map((p) => p.maker).filter(Boolean))];
  return (
    <>
      <section className="page wrap duo top">
        <div><h1>{tx({ id: "Distributor bumbu Minang di Jakarta Timur", en: "A small spice distributor in East Jakarta" })}</h1>
          <p className="lead">{tx({ id: "Bayhaqie Bumbu adalah distributor bumbu di Jakarta Timur. Kami mengumpulkan merek bumbu untuk masakan Minang, lalu mengirimkannya ke tempat Anda.", en: "Bayhaqie Bumbu brings together spice brands for Minang cooking and sends them to your kitchen." })}</p></div>
        <div className="photo"><Image src="/assets/bumbu_salero_padang_2.webp" alt={tx({ id: "Kartu rempah utuh tergantung di kios", en: "Cards of whole spices hanging at a market stall" })} fill sizes="(max-width:800px) 95vw, 560px" priority /></div>
      </section>
      <section className="about-row light"><div className="wrap duo">
        <div className="fan">{["bumbu_gulai_tjik_oneh", "bumbu_kambing_cap_udang", "bumbu_cap_rumah_minang"].map((id) => <Etiket key={id} product={products.find((p) => p.id === id)!} />)}</div>
        <div><h2>{tx({ id: "Yang membuat dan mengemas", en: "Who makes and packs them" })}</h2><p>{tx({ id: "Merek dan resepnya milik para pembuatnya. Tugas kami memastikan barangnya sampai.", en: "The brands and recipes belong to their makers. Our job is getting them to you." })}</p><ul>{makers.map((m) => <li key={m}>{m}</li>)}</ul><p><Link href="/kontak">{tx({ id: "Hubungi kami", en: "Get in touch" })}</Link></p></div>
      </div></section>
    </>
  );
}
