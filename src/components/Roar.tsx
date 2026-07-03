"use client";
import { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { macan, bagian, aum } from "@/lib/tiger";
import { rig } from "@/lib/spice";
import { useLang } from "@/lib/i18n";

const OUT = ["bunga-lawang", "cabai-kering", "kunyit", "kayu-manis", "cengkih", "pala", "kapulaga", "daun-salam", "lengkuas"];
/* Harimau membuka mulut mengikuti gulir dan rempah terlempar keluar. */
export default function Roar() {
  const sec = useRef<HTMLElement>(null), svg = useRef<SVGSVGElement>(null);
  const { tx } = useLang();
  const art = useMemo(() => macan() + Array.from({ length: 14 }, (_, i) => `<g class="bit" data-s="${OUT[i % OUT.length]}"><g></g></g>`).join(""), []);
  useEffect(() => {
    const p = bagian(svg.current!), s = { o: 0, b: 0 }, bits = [...svg.current!.querySelectorAll(".bit")];
    const poses = bits.map((e) => rig(e.firstElementChild!, (e as SVGElement).dataset.s!, 1));
    const draw = () => { aum(p, s.o, 0); bits.forEach((e, i) => { poses[i]((1 - Math.cos(s.b * Math.PI * (3 + (i % 3)))) / 2); const q = Math.max(0, Math.min(1, s.b * 1.7 - (i % 7) * 0.1)), a = ((-24 + ((i * 5) % 14) * 17.5) * Math.PI) / 180, r = q * (400 + (((i * 5) % 14) % 3) * 75); e.setAttribute("transform", `translate(${Math.cos(a) * r * 1.35} ${110 + Math.sin(a) * r * 0.8 - Math.sin(q * Math.PI) * 60}) rotate(${q * (i % 2 ? 260 : -260)}) scale(${0.08 + q * 0.62})`); e.setAttribute("opacity", q > 0.01 ? "1" : "0"); }); };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { s.o = 1; s.b = 0.9; draw(); return; }
    gsap.registerPlugin(ScrollTrigger); draw();
    const ctx = gsap.context(() => {
      gsap.timeline({ scrollTrigger: { trigger: sec.current, start: "top 55%", end: "bottom bottom", scrub: 0.5 }, onUpdate: draw })
        .to(s, { o: 1, duration: 0.35, ease: "power2.in" }, 0.2).to(s, { b: 1, duration: 0.75, ease: "power2.out" }, 0.42);
    }, sec);
    return () => ctx.revert();
  }, []);
  return (
    <section className="roar" ref={sec} aria-labelledby="roar-h">
      <div className="roar-pin">
        <h2 id="roar-h">{tx({ id: "Rasa Minang tidak malu-malu", en: "Minang flavour doesn’t whisper" })}</h2>
        <svg ref={svg} viewBox="-420 -250 840 540" aria-hidden="true" dangerouslySetInnerHTML={{ __html: art }} />
      </div>
    </section>
  );
}
