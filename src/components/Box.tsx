"use client";
import { useEffect, useRef, useState } from "react";
import { createTimeline, stagger } from "animejs";
import { products } from "@/lib/data";
import { MARK_B, MARK_LEAF } from "@/lib/logo";
import { useLang } from "@/lib/i18n";
import { EtiketArt } from "./Etiket";

/* Tumpukan per merek; asam kandis tanpa merek berdiri sendiri. */
const PILES = [...new Set(products.map((p) => p.label.brand))];
const BRANDS = PILES.filter(Boolean).length, N = products.length;
const STEPS = [
  { big: 1, t: { id: "dus dari Jakarta Timur", en: "box from East Jakarta" } },
  { big: N, t: { id: "produk di dalamnya", en: "products inside" } },
  { big: BRANDS, t: { id: "merek, ditambah asam kandis tanpa merek", en: "brands, plus unbranded asam kandis" } },
  { big: 1, t: { id: "chat WhatsApp untuk memesan semuanya", en: "WhatsApp chat to order any of it" } },
];
const TOTAL = 6000;
type Spot = { x: number; y: number; r: number; s: number };
const start = (i: number): Spot => ({ x: (i - (N - 1) / 2) * 13, y: 90, r: 0, s: 0.34 });
const peek = (i: number): Spot => ({ x: (i - (N - 1) / 2) * 40, y: -70 - Math.cos(((i - (N - 1) / 2) / N) * Math.PI) * 95, r: (i - (N - 1) / 2) * 6, s: 0.36 });
const grid = (i: number): Spot => { const row = i < 4 ? 0 : i < 7 ? 1 : 2, n = row === 1 ? 3 : 4, col = i - [0, 4, 7][row]; return { x: (col - (n - 1) / 2) * 150, y: (row - 1) * 188, r: 0, s: 0.45 }; };
const pile = (i: number): Spot => { const b = products[i].label.brand, k = PILES.indexOf(b), n = products.slice(0, i).filter((p) => p.label.brand === b).length; return { x: ((k % 4) - 1.5) * 156 + n * 11, y: (Math.floor(k / 4) - 0.5) * 226 + n * 13, r: n * 5, s: 0.47 }; };
const fan = (i: number): Spot => { const a = (i - (N - 1) / 2) * 8.6, t = (a * Math.PI) / 180; return { x: Math.sin(t) * 300, y: 250 - Math.cos(t) * 300, r: a, s: 0.55 }; };

/* Dus 2D terbuka; linimasa anime.js mengikuti gulir halaman. */
export default function Box() {
  const sec = useRef<HTMLElement>(null), art = useRef<SVGSVGElement>(null);
  const [step, setStep] = useState(0);
  const { tx } = useLang();
  useEffect(() => {
    const el = sec.current!, svg = art.current!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodes = [...svg.querySelectorAll<SVGGElement>(".pc")], back = svg.querySelector(".bx-back")!, front = svg.querySelector(".bx-front")!, flaps = [...svg.querySelectorAll(".flap")];
    const pc = nodes.map((_, i) => start(i)), bx = { y: 0, open: 0, r: 0 };
    const draw = () => {
      pc.forEach((p, i) => nodes[i].setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.r.toFixed(1)}) scale(${p.s.toFixed(3)}) translate(-150 -190)`));
      for (const n of [back, front]) n.setAttribute("transform", `translate(0 ${bx.y.toFixed(1)}) rotate(${bx.r.toFixed(1)})`);
      // tutup dus: dari rapat ke terbuka ke samping
      flaps.forEach((n, i) => { const m = i ? 1 : -1, a = bx.open * 218 * (Math.PI / 180), L = 185 - bx.open * 55; n.setAttribute("d", `M${m * 185} -40L${m * (185 - Math.cos(a) * L)} ${-40 - Math.sin(a) * 60}L${m * (185 - Math.cos(a) * L)} ${-18 - Math.sin(a) * 60}L${m * 185} -18Z`); });
    };
    const move = (to: (i: number) => Spot) => ({ x: (_: unknown, i?: number) => to(i ?? 0).x, y: (_: unknown, i?: number) => to(i ?? 0).y, r: (_: unknown, i?: number) => to(i ?? 0).r, s: (_: unknown, i?: number) => to(i ?? 0).s });
    const tl = createTimeline({ autoplay: false, defaults: { duration: 800, ease: "inOutCubic" } });
    tl.add(bx, { open: 1, duration: 500 }, 200)
      .add(pc, { ...move(peek), duration: 650, delay: stagger(26, { from: "center" }), ease: "outBack" }, 560)
      .add(bx, { y: 900, r: -9, duration: 750, ease: "inCubic" }, 1500)
      .add(pc, { ...move(grid), delay: stagger(32), duration: 750 }, 1560)
      .add(pc, { ...move(pile), delay: stagger(28), duration: 700 }, 3150)
      .add(pc, { ...move(fan), delay: stagger(28), duration: 750 }, 4600);
    const at = () => { const b = el.getBoundingClientRect(); return Math.min(1, Math.max(0, -b.top / Math.max(1, b.height - innerHeight))); };
    const paint = (t: number) => { const ms = t * TOTAL; tl.seek(Math.min(ms, tl.duration)); draw(); setStep(ms < 1500 ? 0 : ms < 3150 ? 1 : ms < 4600 ? 2 : 3); };
    if (calm) { paint(0.48); return () => { tl.revert(); }; }
    let cur = at(), raf = 0, on = false;
    const loop = () => { const g = at(); if (Math.abs(g - cur) > 0.0003) { cur += (g - cur) * 0.14; paint(cur); } raf = on ? requestAnimationFrame(loop) : 0; };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(loop); });
    io.observe(el); paint(cur);
    return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); tl.revert(); };
  }, []);
  return (
    <section className="pack" ref={sec} aria-labelledby="pack-h">
      <div className="pack-pin">
        <div className="pack-say">
          <h2 id="pack-h">{tx({ id: "Banyak merek, satu kiriman", en: "Many brands, one delivery" })}</h2>
          <div className="pack-steps">{STEPS.map((s, i) => <p key={i} className={i === step ? "on" : ""}><b>{s.big}</b><span>{tx(s.t)}</span></p>)}</div>
        </div>
        <svg ref={art} viewBox="-330 -330 660 660" role="img" aria-label={tx({ id: "Dus terbuka dan sebelas produk keluar, lalu berkumpul menurut merek", en: "A box opens and eleven products come out, then gather by brand" })}>
          <g className="bx-back"><path d="M-185 -40H185V60H-185Z" fill="#7a2413" /></g>
          {products.map((p) => <g key={p.id} className="pc"><EtiketArt product={p} /></g>)}
          <g className="bx-front">
            <path d="M-185 -40H185V200A14 14 0 0 1 171 214H-171A14 14 0 0 1 -185 200Z" fill="#ff5436" />
            <path className="flap" fill="#ff8a6e" /><path className="flap" fill="#ff8a6e" />
            <g transform="translate(-160 98) scale(.92)"><path d={MARK_B} fill="#fffbe6" /><path d={MARK_LEAF} fill="#ff5436" /></g>
            <path d="M92 188V150M92 150L80 164M92 150L104 164M134 188V150M134 150L122 164M134 150L146 164M76 198H152" fill="none" stroke="#fffbe6" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      </div>
    </section>
  );
}
