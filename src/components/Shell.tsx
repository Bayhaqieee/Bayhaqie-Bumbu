"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { SHOPEE, wa, WA_SHOW } from "@/lib/data";
import { MARK_B, MARK_LEAF } from "@/lib/logo";
import { keepIndonesian, useLang, useOffer } from "@/lib/i18n";
import { replayOpening } from "./Hero";

const LINKS: { href: string; t: { id: string; en: string } }[] = [
  { href: "/produk", t: { id: "Produk", en: "Products" } },
  { href: "/rempah", t: { id: "Rempah kering", en: "Dry spices" } },
  { href: "/resep", t: { id: "Resep", en: "Recipes" } },
  { href: "/ongkir", t: { id: "Cek ongkir", en: "Shipping" } },
  { href: "/grosir", t: { id: "Grosir", en: "Wholesale" } },
  { href: "/tentang", t: { id: "Tentang", en: "About" } },
  { href: "/kontak", t: { id: "Kontak", en: "Contact" } },
];
const HELLO = { id: "Halo Bayhaqie Bumbu, saya mau tanya produk.", en: "Hello Bayhaqie Bumbu, I have a question about your products." };

export default function Shell({ children }: { children: ReactNode }) {
  const { lang, toggle, tx } = useLang();
  const path = usePathname(), offer = useOffer();
  // menu dicatat per halaman, jadi tombol Kembali di peramban ikut menutupnya
  const [at, setAt] = useState<string | null>(null), open = at === path, close = () => setAt(null);
  const burger = useRef<HTMLButtonElement>(null);
  if (at !== null && at !== path) setAt(null); // pindah halaman lewat jalan apa pun; tanpa ini menu terbuka sendiri saat kembali ke halaman itu
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setAt(null); burger.current?.focus(); } }, wide = matchMedia("(min-width:1121px)"), grow = () => setAt(null);
    document.documentElement.style.overflow = "hidden"; window.addEventListener("keydown", esc); wide.addEventListener("change", grow);
    return () => { document.documentElement.style.overflow = ""; window.removeEventListener("keydown", esc); wide.removeEventListener("change", grow); };
  }, [open]);
  if (path.startsWith("/dasbor")) return <>{children}</>;
  const nav = LINKS.map((l) => <Link key={l.href} href={l.href} aria-current={path.startsWith(l.href) ? "page" : undefined} onClick={close}>{tx(l.t)}</Link>);
  return (
    <>
      <a className="jump" href="#isi">{tx({ id: "Langsung ke isi", en: "Skip to content" })}</a>
      <header className="bar">
        <Link href="/" className="logo" aria-label="Bayhaqie Bumbu" onClick={close}>
          <svg viewBox="6 2 84 96" aria-hidden="true"><path d={MARK_B} fill="currentColor" /><path d={MARK_LEAF} className="leaf" /></svg>
          <span>Bayhaqie Bumbu</span>
        </Link>
        <nav className="links" aria-label={tx({ id: "Menu utama", en: "Main menu" })}>{nav}</nav>
        <button className="lang" onClick={toggle} aria-label={tx({ id: "Switch to English", en: "Ganti ke Bahasa Indonesia" })}><span className={lang === "id" ? "on" : ""}>ID</span><span className={lang === "en" ? "on" : ""}>EN</span></button>
        <button className="burger" ref={burger} aria-expanded={open} aria-controls="menu" onClick={() => setAt(open ? null : path)}>{open ? tx({ id: "Tutup", en: "Close" }) : "Menu"}</button>
      </header>
      {open && <nav id="menu" className="sheet" aria-label={tx({ id: "Menu utama", en: "Main menu" })}>{nav}</nav>}
      <main id="isi" inert={open}>{children}</main>
      <footer className="foot" inert={open}>
        <div className="wrap foot-in">
          <div className="foot-say">
            <h2>{tx({ id: "Masih ragu pilih yang mana?", en: "Not sure which one to pick?" })}</h2>
            <p>{tx({ id: "Ceritakan mau masak apa dan untuk berapa orang. Kami jawab langsung di WhatsApp.", en: "Tell us what you’re cooking and for how many. We answer on WhatsApp ourselves." })}</p>
            <a className="btn wa" href={wa(tx(HELLO))} target="_blank" rel="noopener noreferrer">{tx({ id: "Chat WhatsApp", en: "Chat on WhatsApp" })}</a>
          </div>
          <div className="foot-links">
            <nav aria-label={tx({ id: "Menu bawah", en: "Footer menu" })}>{nav}</nav>
            <p><a href={wa(tx(HELLO))} target="_blank" rel="noopener noreferrer">{WA_SHOW}</a><br /><a href={SHOPEE} target="_blank" rel="noopener noreferrer">Shopee duta_5910</a><br />{tx({ id: "Jakarta Timur, Indonesia", en: "East Jakarta, Indonesia" })}</p>
            <p><Link href="/dasbor">{tx({ id: "Dasbor pemilik", en: "Owner dashboard" })}</Link></p>
            {path === "/" && <button className="replay" onClick={() => { window.scrollTo({ top: 0, behavior: "instant" }); replayOpening(); }}>{tx({ id: "Putar ulang pembuka", en: "Replay the opening" })}</button>}
          </div>
        </div>
      </footer>
      {offer && !open && <div className="offer" lang="en"><button onClick={toggle}>View in English</button><button onClick={keepIndonesian} lang="id">Tetap Indonesia</button></div>}
    </>
  );
}
