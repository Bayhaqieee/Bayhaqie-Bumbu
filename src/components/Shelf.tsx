"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { products } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import Card from "./Card";

export default function Shelf() {
  const rail = useRef<HTMLDivElement>(null);
  const { tx } = useLang();
  useEffect(() => {
    const el = rail.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = [...el.children];
    // kartu condong halus mengikuti kecepatan geser
    const lean = gsap.quickTo(cards, "skewX", { duration: 0.5, ease: "power3" });
    let last = el.scrollLeft, t: ReturnType<typeof setTimeout>;
    const onScroll = () => { lean(gsap.utils.clamp(-5, 5, (last - el.scrollLeft) * 0.12)); last = el.scrollLeft; clearTimeout(t); t = setTimeout(() => lean(0), 80); };
    el.addEventListener("scroll", onScroll, { passive: true });
    gsap.set(cards, { y: 70, autoAlpha: 0 });
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); gsap.to(cards, { y: 0, autoAlpha: 1, duration: 0.8, ease: "power4.out", stagger: 0.06 }); } }, { threshold: 0.15 });
    io.observe(el);
    return () => { clearTimeout(t); io.disconnect(); el.removeEventListener("scroll", onScroll); gsap.killTweensOf(cards); gsap.set(cards, { clearProps: "all" }); };
  }, []);
  const go = (d: number) => rail.current?.scrollBy({ left: d * 340, behavior: "smooth" });
  return (
    <section className="shelf light" aria-labelledby="shelf-h">
      <div className="wrap shelf-head">
        <h2 id="shelf-h">{tx({ id: "Sebelas produk kemasan", en: "Eleven packed products" })}</h2>
        <div className="arrows">
          <button onClick={() => go(-1)} aria-label={tx({ id: "Geser ke kiri", en: "Scroll left" })}>←</button>
          <button onClick={() => go(1)} aria-label={tx({ id: "Geser ke kanan", en: "Scroll right" })}>→</button>
        </div>
      </div>
      <div className="rail" ref={rail} tabIndex={0} role="group" aria-label={tx({ id: "Rak produk", en: "Product shelf" })}>{products.map((p) => <Card key={p.id} p={p} />)}</div>
      <div className="wrap"><Link className="btn line" href="/produk">{tx({ id: "Lihat semua produk", en: "See all products" })}</Link></div>
    </section>
  );
}
