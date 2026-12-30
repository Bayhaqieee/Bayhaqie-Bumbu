"use client";
import { useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import type { Dry } from "@/lib/dry";
import { rig, spiceBox } from "@/lib/spice";
import { useLang } from "@/lib/i18n";

/* Poster bergerak untuk satu rempah. Tata letak di CSS adalah keadaan akhirnya, jadi tanpa gerak pun poster tetap utuh. */
const FLOAT: [x: number, y: number, size: number, turn: number, bit: 1 | 2][] = [[13, 19, 24, -24, 1], [85, 25, 21, 38, 2], [11, 76, 19, 62, 2], [87, 79, 25, -46, 1], [50, 9, 16, 110, 1], [66, 91, 15, 15, 2]];
const lines = (w: string) => { const p = w.split(" "), m = Math.ceil(w.length / 2); return p.length > 1 ? p : w.length < 6 ? [w] : [w.slice(0, m), w.slice(m)]; };
const FRONT = "M22 236A178 46 0 0 0 378 236", BACK = "M22 236A178 46 0 0 1 378 236";

type Pose = { v: number };
/* k = pose gambar utama, m = pose butir. Nilainya mengikuti ketukan poster, jadi rempahnya ikut melengkung, terbelah, atau mekar. */
function build(el: HTMLElement, style: Dry["style"], k: Pose, m: Pose) {
  const q = gsap.utils.selector(el), intro = gsap.timeline(), loop: gsap.core.Animation[] = [];
  const main = q(".p-main"), bits = q(".p-bit i"), slots = q(".p-bit");
  const drift = (t: Element[], y: number, r: number) => t.forEach((n, i) => loop.push(gsap.to(n, { y: i % 2 ? y : -y, rotation: i % 2 ? r : -r, duration: 2.3 + (i % 3) * 0.45, ease: "sine.inOut", yoyo: true, repeat: -1 })));
  const spray = (at: number) => intro.from(slots, { left: "50%", top: "52%", scale: 0, rotation: "+=260", duration: 0.9, ease: "expo.out", stagger: 0.03 }, at);
  loop.push(gsap.fromTo(m, { v: 0 }, { v: 1, duration: style === "burst" ? 0.84 : 1.5, ease: "sine.inOut", yoyo: true, repeat: -1 }));
  if (style === "band") {
    const text = q("textPath")[0] as unknown as SVGTextPathElement;
    intro.from(main, { yPercent: 130, rotation: -30, duration: 1, ease: "back.out(1.3)" }, 0).from(slots, { yPercent: 420, rotation: "+=180", duration: 1.1, ease: "back.out(1.2)", stagger: 0.06 }, 0.1)
      .from(q(".p-back,.p-front"), { scaleX: 0, transformOrigin: "50% 50%", duration: 0.75, ease: "expo.out" }, 0.55);
    // kata berlari menyamping dengan sentakan, lalu berhenti sebentar
    const o = { v: 0 }, step = () => text.setAttribute("startOffset", `${-(o.v % 1) * unit}`), unit = (text.getComputedTextLength() || 900) / 6;
    loop.push(gsap.timeline({ repeat: -1, onUpdate: step }).to(o, { v: 1, duration: 1.7, ease: "power3.inOut" }).to(o, { v: 2, duration: 1.7, ease: "power3.inOut" }, "+=.35").to({}, { duration: 0.35 })
      .fromTo(k, { v: 0 }, { v: 1, duration: 1.7, ease: "back.inOut(1.6)" }, 0).to(k, { v: 0, duration: 1.7, ease: "back.inOut(1.6)" }, 2.05));
    drift(main, 9, 3); drift(bits, 14, 12);
  } else if (style === "rows") {
    const lines = q(".p-line"), run = q(".p-line span");
    intro.from(lines, { yPercent: 110, opacity: 0, duration: 0.7, ease: "power4.out", stagger: 0.05 }, 0).from(main, { scale: 0, rotation: -120, duration: 0.95, ease: "back.out(1.5)" }, 0.35).from(q(".p-seal"), { scale: 0, rotation: 180, duration: 0.7, ease: "back.out(1.9)" }, 0.85);
    run.forEach((n, i) => loop.push(gsap.fromTo(n, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 15 + (i % 3) * 3, ease: "none", repeat: -1 })));
    loop.push(gsap.to(q(".p-seal svg"), { rotation: 360, transformOrigin: "50% 50%", duration: 11, ease: "none", repeat: -1 }), gsap.fromTo(q(".p-rock"), { rotation: -7 }, { rotation: 7, duration: 2.1, ease: "sine.inOut", yoyo: true, repeat: -1 }), gsap.fromTo(k, { v: 0 }, { v: 1, duration: 2.1, ease: "sine.inOut", yoyo: true, repeat: -1 }));
  } else if (style === "burst") {
    const w = q(".p-stack b");
    intro.from(main, { scale: 0.05, rotation: -420, duration: 1.15, ease: "expo.out" }, 0);
    w.forEach((n, i) => intro.from(n, { yPercent: (Math.floor(w.length / 2) - i) * 100, opacity: 0, duration: 0.7, ease: "expo.out" }, 0.4));
    spray(0.5);
    // satu baris bergantian menjadi garis tepi
    const t = gsap.timeline({ repeat: -1 }); w.forEach((n, i) => t.call(() => w.forEach((m, j) => m.classList.toggle("hollow", i === j)), [], i * 0.42)); t.to({}, { duration: 0.42 });
    loop.push(t, gsap.to(q(".p-rock"), { keyframes: { scale: [1, 1.09, 1], rotation: [0, 5, 0] }, duration: 1.68, ease: "power2.inOut", repeat: -1 }), gsap.fromTo(k, { v: 0 }, { keyframes: { v: [0, 1.12, 0] }, duration: 1.68, ease: "power2.inOut", repeat: -1 })); drift(bits, 10, 26);
  } else {
    const w = q(".p-word b");
    intro.from(q(".p-word"), { scale: 5.5, xPercent: 95, duration: 1.15, ease: "expo.inOut" }, 0).from(main, { yPercent: -230, scaleY: 1.7, scaleX: 0.72, duration: 0.5, ease: "power3.in" }, 0.75)
      .to(main, { scaleY: 0.82, scaleX: 1.12, duration: 0.09, ease: "power2.out" }, 1.25).to(main, { scaleY: 1, scaleX: 1, duration: 0.7, ease: "elastic.out(1,.42)" }, 1.34)
      .fromTo(w, { y: 0 }, { keyframes: { y: [0, -16, 0] }, duration: 0.4, ease: "power2.out", stagger: 0.04 }, 1.25);
    // jatuh dulu tertutup, terbuka saat menghantam, lalu bergoyang
    intro.fromTo(k, { v: 0 }, { v: 1.35, duration: 0.14, ease: "power2.out" }, 1.24).to(k, { v: 0, duration: 1.1, ease: "elastic.out(1,.35)" }, 1.38)
      .to(k, { v: 1, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1 }, 2.6);
    spray(1.22);
    w.forEach((n, i) => loop.push(gsap.fromTo(n, { skewX: i % 2 ? 7 : -7 }, { skewX: i % 2 ? -7 : 7, duration: 1.9, ease: "sine.inOut", yoyo: true, repeat: -1 })));
    q(".p-steam path").forEach((n, i) => loop.push(gsap.fromTo(n, { y: 34, opacity: 0 }, { keyframes: { y: [34, -6, -46], opacity: [0, 0.85, 0], x: [0, i % 2 ? 9 : -9, 0] }, duration: 2.8, delay: i * 0.7, ease: "sine.inOut", repeat: -1 })));
    drift(q(".p-rock"), 5, 2); drift(bits, 9, 18);
  }
  return { intro, loop };
}

export default function Poster({ s, big = false, still = false }: { s: Dry; big?: boolean; still?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const { tx } = useLang();
  const name = tx(s.name), word = name.toUpperCase(), parts = lines(word), long = Math.max(...parts.map((p) => p.length));
  // poster yang sedang ditinggalkan diam saja, tetapi harus sudah tergambar sebelum layar dicat
  useLayoutEffect(() => { if (still) for (const e of box.current!.querySelectorAll<SVGElement>("[data-n]")) rig(e, s.id, Number(e.dataset.n) as 0 | 1 | 2)(0.5); }, [s, still]);
  useEffect(() => {
    if (still) return;
    const el = box.current!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let a: ReturnType<typeof build> | undefined;
    const k = { v: 0 }, m = { v: 0 }; let on = false, turn = s.id.length, poses: { n: number; set: (v: number) => void }[] | undefined;
    // di ubin kecil bentuk dihitung bergiliran, satu gambar per langkah, supaya ponsel sederhana tetap lancar
    const draw = () => {
      if (!poses) return; turn++;
      if (big) { for (const x of poses) if (!x.n) x.set(k.v); else if (turn % 2) x.set(m.v); return; }
      if (turn % 3 === 0) poses.find((x) => !x.n)?.set(k.v);
      else if (turn % 3 === 1) { const f = poses.filter((x) => x.n); f[((turn / 3) | 0) % f.length]?.set(m.v); }
    };
    // gambar baru dipasang saat posternya hampir terlihat
    const mount = () => { poses ??= [...el.querySelectorAll<SVGElement>("[data-n]")].map((e) => { const n = Number(e.dataset.n) as 0 | 1 | 2; return { n, set: rig(e, s.id, n) }; }); };
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { mount(); if (calm) poses!.forEach((x) => x.set(0.5)); near.disconnect(); } }, { rootMargin: "400px" });
    near.observe(el);
    if (calm) return () => near.disconnect();
    const ctx = gsap.context(() => { a = build(el, s.style, k, m); a.intro.pause(0); a.loop.forEach((t) => t.pause()); }, el);
    const run = (go: boolean) => { if (!a || go === on) return; on = go; if (on) { mount(); gsap.ticker.add(draw); a.intro.play(); } else { gsap.ticker.remove(draw); a.intro.pause(); } a.loop.forEach((t) => (on ? t.play() : t.pause())); };
    const io = new IntersectionObserver(([e]) => run(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => { near.disconnect(); io.disconnect(); gsap.ticker.remove(draw); ctx.revert(); el.querySelectorAll(".hollow").forEach((n) => n.classList.remove("hollow")); };
  }, [s, name, still, big]);
  const id = `pt-${s.id}${big ? "-b" : ""}`;
  const pic = (n: 0 | 1 | 2) => <svg className="art" viewBox={spiceBox(n)} data-n={n} />;
  const product = <div className="p-main"><div className="p-rock">{pic(0)}</div></div>;
  const floats = (s.style === "rows" ? [] : s.style === "band" ? FLOAT.slice(0, 4) : big ? FLOAT : FLOAT.slice(0, 5)).map(([x, y, z, t, b], i) => <div key={i} className="p-bit" style={{ left: `${x}%`, top: `${y}%`, "--w": z, rotate: `${t}deg` } as CSSProperties}><i>{pic(b)}</i></div>);
  return (
    <div ref={box} aria-hidden="true" className={`pst ${s.style}${big ? " big" : ""}`} style={{ "--pb": s.bg, "--pc": s.c, "--n": word.length, "--l": long, "--k": parts.length } as CSSProperties}>
      {s.style === "band" && <svg className="p-back" viewBox="0 0 400 440"><g transform="rotate(-7 200 236)"><path d={`${BACK}V296A178 46 0 0 0 22 296Z`} /></g></svg>}
      {s.style === "rows" && <div className="p-lines">{Array.from({ length: 7 }, (_, i) => <div className="p-line" key={i}><span>{`${word} `.repeat(8)}</span></div>)}</div>}
      {s.style === "burst" && <div className="p-stack">{Array.from({ length: 5 }, (_, i) => <b key={i}>{word}</b>)}</div>}
      {s.style === "giant" && <div className="p-word">{parts.map((p) => <b key={p}>{p}</b>)}</div>}
      {s.style === "giant" && <svg className="p-steam" viewBox="0 0 200 120">{[50, 100, 150].map((x) => <path key={x} d={`M${x} 110C${x - 24} 84 ${x + 24} 62 ${x} 36S${x + 10} 12 ${x} 6`} />)}</svg>}
      {product}{floats}
      {s.style === "band" && <svg className="p-front" viewBox="0 0 400 440"><g transform="rotate(-7 200 236)"><path d={`${FRONT}V296A178 46 0 0 1 22 296Z`} /><path id={id} d="M22 281A178 46 0 0 0 378 281" className="p-guide" /><clipPath id={`${id}-c`}><path d={`${FRONT}V296A178 46 0 0 1 22 296Z`} /></clipPath><text clipPath={`url(#${id}-c)`}><textPath href={`#${id}`}>{`${word} \u2022 `.repeat(6)}</textPath></text></g></svg>}
      {s.style === "rows" && <div className="p-seal"><svg viewBox="-60 -60 120 120"><circle r="57" /><path id={id} d="M0 -40A40 40 0 1 1 -.1 -40" className="p-guide" /><text><textPath href={`#${id}`} textLength="246">{tx({ id: "REMPAH KERING • JAKARTA • ", en: "DRY SPICES • JAKARTA • " })}</textPath></text></svg><i>{pic(1)}</i></div>}
    </div>
  );
}
