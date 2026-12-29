"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { DISHES, products } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import Calculator from "@/components/Calculator";
import Card from "@/components/Card";
import Hero from "@/components/Hero";
import Box from "@/components/Box";
import Roar from "@/components/Roar";
import Shelf from "@/components/Shelf";
import Stage from "@/components/Stage";

export default function Home() {
  const { tx } = useLang();
  const [dish, setDish] = useState("rendang");
  const d = DISHES.find((x) => x.id === dish)!;
  const match = products.filter((p) => p.dishes.includes(dish));

  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = gsap.from(".dish-out .card", { y: 46, opacity: 0, duration: 0.6, ease: "power4.out", stagger: 0.05, clearProps: "all" });
    return () => { t.revert(); };
  }, [dish]);

  return (
    <>
      <Hero />
      <Box />
      <Shelf />
      <Stage />
      <Roar />
      <section className="dish" aria-labelledby="dish-h">
        <div className="wrap">
          <h2 id="dish-h">{tx({ id: "Mau masak apa?", en: "What are you cooking?" })}</h2>
          <div className="chips" role="group" aria-labelledby="dish-h">{DISHES.map((x) => <button key={x.id} aria-pressed={x.id === dish} onClick={() => setDish(x.id)}>{tx(x.name)}</button>)}</div>
          <p className="dish-note" aria-live="polite">{tx(d.note)}</p>
          <div className="dish-out">{match.map((p) => <Card key={p.id} p={p} />)}</div>
        </div>
      </section>
      <section className="ship light" aria-labelledby="ship-h">
        <div className="wrap">
          <h2 id="ship-h">{tx({ id: "Berapa ongkirnya ke tempat Anda?", en: "How much is shipping to you?" })}</h2>
          <Calculator />
        </div>
      </section>
    </>
  );
}
