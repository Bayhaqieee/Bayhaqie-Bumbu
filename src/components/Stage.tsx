"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { DRY } from "@/lib/dry";
import { spiceArt, spiceBox } from "@/lib/spice";
import { waPhoto } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import Poster from "./Poster";

const START = 1;
/* Panggung satu layar: poster berganti dengan warna baru yang membanjiri layar. */
export default function Stage() {
  const { tx } = useLang();
  const [now, setNow] = useState(START), [old, setOld] = useState<number | null>(null), [auto, setAuto] = useState(true), [seen, setSeen] = useState(false), [near, setNear] = useState(false);
  const sec = useRef<HTMLElement>(null), top = useRef<HTMLDivElement>(null), rail = useRef<HTMLDivElement>(null);
  const s = DRY[now];
  const go = useCallback((n: number) => { setOld(now); setNow((n + DRY.length) % DRY.length); }, [now]);
  useEffect(() => { const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.45 }); io.observe(sec.current!); return () => io.disconnect(); }, []);
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "600px" }); io.observe(sec.current!); return () => io.disconnect(); }, []);
  useEffect(() => {
    if (!auto || !seen || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => go(now + 1), 5600); return () => clearTimeout(t);
  }, [auto, seen, now, go]);
  useEffect(() => {
    if (old === null) return;
    const r = rail.current!, b = r.children[now] as HTMLElement; r.scrollTo({ left: b.offsetLeft - r.clientWidth / 2 + b.clientWidth / 2, behavior: "smooth" });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = gsap.fromTo(top.current, { clipPath: "circle(0% at 50% 56%)" }, { clipPath: "circle(120% at 50% 56%)", duration: 0.85, ease: "power3.inOut", clearProps: "clipPath" });
    return () => { t.revert(); };
  }, [now, old]);
  return (
    <section className="stage" ref={sec} aria-labelledby="dry-h" aria-roledescription="carousel" onKeyDown={(e) => { if (e.key === "ArrowRight") go(now + 1); if (e.key === "ArrowLeft") go(now - 1); }}>
      {old !== null && <div className="stage-in"><Poster key={`o${old}`} s={DRY[old]} big still /></div>}
      <div className="stage-in" ref={top}><Poster key={s.id} s={s} big /></div>
      <div className="stage-top"><h2 id="dry-h">{tx({ id: "18 rempah kering", en: "18 dry spices" })}</h2><Link className="btn" href="/rempah">{tx({ id: "Pilih rempah", en: "Choose spices" })}</Link></div>
      <div className="stage-foot">
        <p><b>{tx(s.name)}</b> {tx(s.use)}<br /><a href={waPhoto([tx(s.name)], tx)} target="_blank" rel="noopener noreferrer">{tx({ id: "Mau lihat aslinya? Minta foto", en: "Want to see the real thing? Ask for photos" })}</a></p>
        <button className="stage-stop" onClick={() => setAuto(!auto)}>{auto ? tx({ id: "Jeda", en: "Pause" }) : tx({ id: "Putar", en: "Play" })}</button>
        <div className="stage-rail" ref={rail}>{DRY.map((x, i) => <button key={x.id} style={{ background: x.bg }} aria-current={i === now} aria-label={tx(x.name)} onClick={() => { if (i !== now) { setAuto(false); go(i); } }}>{near && <svg viewBox={spiceBox(1)} aria-hidden="true" dangerouslySetInnerHTML={{ __html: spiceArt(x.id, 1, 0.4) }} />}</button>)}</div>
      </div>
    </section>
  );
}
