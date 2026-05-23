"use client";
import { products } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import Card from "@/components/Card";

export default function Home() {
  const { tx } = useLang();
  return (
    <>
      <section className="page wrap"><h1>{tx({ id: "Asam dan bumbu masakan Minang", en: "Tamarind and spices for Minang cooking" })}</h1><div className="grid">{products.map((p) => <Card key={p.id} p={p} />)}</div></section>
    </>
  );
}
