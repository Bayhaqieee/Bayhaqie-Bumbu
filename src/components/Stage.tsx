"use client";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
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
  const sec = useRef<HTMLElement>(null), top = useRef<HTMLDivElement>(null), rail = useRef<HTMLDivElement>(null), from = useRef("50% 56%"), down = useRef<[number, number] | null>(null);
  const s = DRY[now];
  const go = useCallback((n: number) => { setOld(now); setNow((n + DRY.length) % DRY.length); }, [now]);
  /** Dipilih sendiri oleh pengunjung: putaran otomatis berhenti. */
  const pick = (n: number, at = "50% 56%") => { from.current = at; setAuto(false); go(n); };
  useEffect(() => { const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.45 }); io.observe(sec.current!); return () => io.disconnect(); }, []);
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "600px" }); io.observe(sec.current!); return () => io.disconnect(); }, []);
  useEffect(() => {
    if (!auto || !seen || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => go(now + 1), 5600); return () => clearTimeout(t);
  }, [auto, seen, now, go]);
  useLayoutEffect(() => {
    if (old === null) return;
    const r = rail.current!, b = r.children[now] as HTMLElement; r.scrollTo({ left: b.offsetLeft - r.clientWidth / 2 + b.clientWidth / 2, behavior: "smooth" });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const at = from.current; from.current = "50% 56%";
    const t = gsap.fromTo(top.current, { clipPath: `circle(0% at ${at})` }, { clipPath: `circle(150% at ${at})`, duration: 0.85, ease: "power3.inOut", clearProps: "clipPath" });
    return () => { t.revert(); };
  }, [now, old]);
  return (
    <section className="stage" ref={sec} aria-labelledby="dry-h" aria-roledescription="carousel" onKeyDown={(e) => { if (e.key === "ArrowRight") pick(now + 1, "100% 50%"); if (e.key === "ArrowLeft") pick(now - 1, "0% 50%"); }}
      onPointerDown={(e) => { down.current = (e.target as Element).closest("a,button,.stage-rail") ? null : [e.clientX, e.clientY]; }} onPointerCancel={() => { down.current = null; }}
      onPointerUp={(e) => { const d = down.current; down.current = null; if (!d) return; const x = e.clientX - d[0], y = e.clientY - d[1]; if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.4) pick(now + (x < 0 ? 1 : -1), x < 0 ? "100% 50%" : "0% 50%"); }}>
      {old !== null && <div className="stage-in"><Poster key={`o${old}`} s={DRY[old]} big still /></div>}
      <div className="stage-in" ref={top}><Poster key={s.id} s={s} big /></div>
      <div className="stage-top"><h2 id="dry-h">{tx({ id: "18 rempah kering", en: "18 dry spices" })}</h2><Link className="btn" href="/rempah">{tx({ id: "Pilih rempah", en: "Choose spices" })}</Link></div>
      <div className="stage-foot" onFocus={(e) => { if (e.target.matches(":focus-visible")) setAuto(false); }}>
        <p><b>{tx(s.name)}</b> {tx(s.use)}<br /><a href={waPhoto([tx(s.name)], tx)} target="_blank" rel="noopener noreferrer">{tx({ id: "Mau lihat aslinya? Minta foto", en: "Want to see the real thing? Ask for photos" })}</a></p>
        <button className="stage-stop" onClick={() => setAuto(!auto)}>{auto ? tx({ id: "Jeda", en: "Pause" }) : tx({ id: "Putar", en: "Play" })}</button>
        <div className="stage-rail" ref={rail} data-run={auto && seen ? "" : undefined} onPointerDown={() => setAuto(false)}>{DRY.map((x, i) => <button key={x.id} style={{ background: x.bg }} aria-current={i === now} aria-label={tx(x.name)} onClick={() => { if (i !== now) pick(i, "50% 100%"); }}>{near && <svg viewBox={spiceBox(1)} aria-hidden="true" dangerouslySetInnerHTML={{ __html: spiceArt(x.id, 1, 0.4) }} />}{i === now && <i key={now} />}</button>)}</div>
      </div>
    </section>
  );
}
