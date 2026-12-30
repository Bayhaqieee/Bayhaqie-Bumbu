"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { drawLock, DEFS, type LockState } from "@/lib/lock";
import { rig } from "@/lib/spice";
import { useLang } from "@/lib/i18n";

const OPEN: LockState = { grow: 1, gap: -0.78, spin: 90, lift: 1 };
/* arah (derajat), jarak, ukuran, terhadap gembok */
const AROUND: [string, number, number, number][] = [["cabai-kering", 205, 2.75, 0.78], ["bunga-lawang", 318, 2.7, 0.8], ["daun-salam", 28, 2.75, 0.78], ["kayu-manis", 98, 2.45, 0.6], ["kapulaga", 150, 2.7, 0.5]];
export const replayOpening = () => window.dispatchEvent(new Event("bumbu:opening"));

/* Satu adegan: kunci masuk, berputar, gembok terbuka, lalu gembok yang sama bergeser menjadi gambar utama. */
export default function Hero() {
  const sec = useRef<HTMLElement>(null), svg = useRef<SVGSVGElement>(null);
  const skip = useRef<() => void>(() => {}), tap = useRef<() => void>(() => {});
  const { tx, lang } = useLang();

  const play = useCallback((wanted: boolean) => {
    const el = sec.current!, s = svg.current!, html = document.documentElement;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, intro = wanted && !calm;
    if (intro) html.dataset.playing = "1"; // memberi tahu pengaman di layout bahwa pembuka memang sedang berjalan
    s.innerHTML = `<defs>${DEFS}</defs><g class="sp">${AROUND.map(() => `<g class="bit"><g class="in"></g></g>`).join("")}</g><g class="mv"><g class="fl"><g class="lk"></g></g></g>`;
    const mv = s.querySelector(".mv")!, fl = s.querySelector(".fl")!, lk = s.querySelector(".lk")!, bits = [...s.querySelectorAll(".bit")], ins = [...s.querySelectorAll(".in")];
    const poses = ins.map((e, i) => rig(e, AROUND[i][0], 1));
    const st: LockState = intro ? { grow: 0, gap: 0.55, spin: -230, lift: 0 } : { ...OPEN };
    const cam = { t: intro ? 0 : 1, k: intro ? 0.86 : 1, x: 0, y: 0, r: 0, o: intro ? 0 : 1, b: intro ? 0 : 1 };
    let last = "";
    const paint = () => { const key = `${st.grow},${st.gap},${st.spin},${st.lift}`; if (key !== last) { last = key; lk.innerHTML = drawLock(st); } };
    const place = () => {
      const W = el.clientWidth, H = el.clientHeight, wide = W > 900, mix = (a: number, b: number) => a + (b - a) * cam.t;
      s.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const k0 = Math.min(W / 620, H / 640) * 0.98, k1 = wide ? Math.min(W / 1040, H / 690) : Math.min(W / 560, H / (H < 660 ? 1290 : 1120));
      const k = mix(k0, k1) * cam.k, x = mix(W * 0.5 + 30 * k0, wide ? W * 0.73 : W * 0.53) + cam.x * k, y = mix(H * 0.5 + 24 * k0, wide ? H * 0.575 : H * (H < 660 ? 0.315 : 0.355)) + cam.y * k;
      mv.setAttribute("transform", `translate(${x} ${y}) scale(${k}) rotate(${cam.r})`); mv.setAttribute("opacity", String(cam.o));
      bits.forEach((b, i) => { const [, a0, r, z] = AROUND[i], a = !wide && i === 4 ? 172 : a0, q = cam.b, rr = r * 100 * k1 * q * (wide ? 1 : 0.92); b.setAttribute("transform", `translate(${x + Math.cos((a * Math.PI) / 180) * rr} ${y + Math.sin((a * Math.PI) / 180) * rr * (wide ? 0.92 : 0.8)}) scale(${z * k1 * q}) rotate(${(1 - q) * -160})`); b.setAttribute("opacity", String(!wide && i === 3 ? 0 : Math.min(1, q * 2))); });
    };
    paint(); place();
    const done = () => { try { sessionStorage.setItem("bumbu-opened", "1"); } catch { /* abaikan */ } html.dataset.opened = "1"; };
    const loops: gsap.core.Tween[] = [];

    const ctx = gsap.context(() => {
      if (calm) { done(); return; }
      loops.push(gsap.to(fl, { y: -9, rotation: 1.2, svgOrigin: "0 0", duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 }));
      ins.forEach((n, i) => { const o = { v: 0 }; loops.push(gsap.to(o, { v: 1, duration: 1.7 + i * 0.25, ease: "sine.inOut", yoyo: true, repeat: -1, onUpdate: () => poses[i](o.v) }), gsap.to(n, { rotation: i % 2 ? 16 : -16, y: i % 2 ? 12 : -12, svgOrigin: "0 0", duration: 2.4 + i * 0.35, ease: "sine.inOut", yoyo: true, repeat: -1 })); });
      if (!intro) { done(); return; }
      const split = SplitText.create(el.querySelector("h1")!, { type: "words,chars", mask: "words", aria: "auto" });
      const tl = gsap.timeline({ onUpdate: () => { paint(); place(); }, onComplete: () => { split.revert(); done(); } });
      tl.to(cam, { o: 1, k: 1, duration: 0.55, ease: "power3.out" }, 0)
        .to(st, { grow: 1, duration: 0.8, ease: "power3.out" }, 0.4)
        .to(st, { spin: 0, duration: 1.05, ease: "power3.out" }, 0.4)
        .to(st, { gap: 0.3, duration: 0.8, ease: "power2.out" }, 0.4)
        .to(st, { gap: 0.42, duration: 0.32, ease: "power2.inOut" }, 1.45)
        .to(st, { gap: -0.78, duration: 0.34, ease: "power3.in" }, 1.77)
        .to(cam, { x: 9, y: 6, r: 1.6, duration: 0.09, ease: "power2.out" }, 2.09).to(cam, { x: 0, y: 0, r: 0, duration: 0.45, ease: "elastic.out(1,.45)" }, 2.18)
        .to(st, { spin: 96, duration: 0.36, ease: "power3.inOut" }, 2.55).to(st, { spin: 90, duration: 0.18, ease: "power2.out" }, 2.91)
        .to(st, { lift: 1, duration: 0.42, ease: "back.out(2.4)" }, 2.84)
        .to(cam, { y: 10, r: -2, duration: 0.1, ease: "power2.out" }, 2.84).to(cam, { y: 0, r: 0, duration: 0.6, ease: "elastic.out(1,.4)" }, 2.94)
        .to(cam, { t: 1, duration: 1, ease: "expo.inOut" }, 3.35)
        .to(cam, { b: 1, duration: 0.95, ease: "back.out(1.3)" }, 3.95)
        .call(() => { html.dataset.opened = "1"; }, [], 3.9)
        .from(split.chars, { yPercent: 115, duration: 0.75, ease: "power4.out", stagger: 0.018 }, 3.92)
        .from(el.querySelectorAll(".hero-foot > *"), { y: 26, autoAlpha: 0, duration: 0.6, ease: "power3.out", stagger: 0.08 }, 4.35);
      skip.current = () => tl.progress(1);
    }, el);
    // ketuk gembok untuk mengunci dan membukanya lagi
    let busy = false;
    tap.current = () => {
      if (busy || calm || !html.dataset.opened) return; busy = true;
      ctx.add(() => { gsap.timeline({ onUpdate: () => { paint(); place(); }, onComplete: () => { busy = false; } })
        .to(st, { lift: 0, duration: 0.24, ease: "power3.in" }, 0).to(st, { spin: 0, duration: 0.3, ease: "power2.inOut" }, 0.12).to(st, { spin: 90, duration: 0.34, ease: "power3.inOut" }, 0.75)
        .to(st, { lift: 1, duration: 0.42, ease: "back.out(2.4)" }, 1.02).to(cam, { y: 9, r: -2, duration: 0.09 }, 1.02).to(cam, { y: 0, r: 0, duration: 0.6, ease: "elastic.out(1,.4)" }, 1.12); });
    };
    const ro = new ResizeObserver(place); ro.observe(el);
    // tidak ada yang bergerak selama gambar utamanya di luar layar
    const io = new IntersectionObserver(([e]) => loops.forEach((t) => (e.isIntersecting ? t.play() : t.pause()))); io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); ctx.revert(); delete html.dataset.playing; };
  }, []);

  useEffect(() => {
    let stop = play(!document.documentElement.dataset.opened);
    const again = () => { stop(); delete document.documentElement.dataset.opened; stop = play(true); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.documentElement.dataset.opened) skip.current(); };
    window.addEventListener("bumbu:opening", again); window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("keydown", esc); window.removeEventListener("bumbu:opening", again); stop(); };
  }, [play]);

  return (
    <section className="hero" ref={sec}>
      <svg ref={svg} className="scene" aria-hidden="true" />
      <button className="lock-hit" onClick={() => tap.current()} aria-label={tx({ id: "Kunci dan buka gembok", en: "Lock and unlock the padlock" })} />
      <div className="hero-say">
        <h1 key={lang}>{tx({ id: "Buka rasa masakan Minang", en: "Unlock Minang cooking" })}</h1>
        <div className="hero-foot">
          <p>{tx({ id: "Asam, bumbu rendang dan gulai, serta rempah kering. Dikirim dari Jakarta ke dapur, warung, dan restoran.", en: "Tamarind, asam kandis, rendang and gulai blends, and dry spices. Sent from Jakarta to kitchens, shops and restaurants." })}</p>
          <div className="cta"><Link className="btn" href="/produk">{tx({ id: "Lihat produk", en: "See the products" })}</Link><Link className="btn line" href="/ongkir">{tx({ id: "Cek ongkir", en: "Check shipping" })}</Link></div>
        </div>
      </div>
      <button className="skip" onClick={() => skip.current()}>{tx({ id: "Lewati", en: "Skip" })}</button>
    </section>
  );
}
