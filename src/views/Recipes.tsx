"use client";
import Link from "next/link";
import { byId, recipes } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import Etiket from "@/components/Etiket";
export default function Recipes() {
  const { tx } = useLang();
  return (
    <>
      <section className="page wrap"><h1>{tx({ id: "Resep dari belakang kemasan", en: "Recipes from the back of the pack" })}</h1>
        <p className="lead">{tx({ id: "Petunjuk masak yang tercetak di kemasannya, kami rapikan supaya mudah diikuti.", en: "The cooking notes printed on the packs, tidied up so they’re easy to follow." })}</p></section>
      {recipes.map((r) => (
        <article className="recipe" id={r.id} key={r.id}>
          <div className="wrap recipe-in">
            <Link href={`/produk/${r.product}`} className="recipe-label"><Etiket product={byId(r.product)!} /></Link>
            <div><h2>{tx(r.title)}</h2><p className="lead">{tx(r.serve)}</p><h3>{tx({ id: "Bahan segar", en: "Fresh ingredients" })}</h3><ul>{r.fresh.map((f) => <li key={f.en}>{tx(f)}</li>)}</ul></div>
            <ol>{r.steps.map((s) => <li key={s.en}>{tx(s)}</li>)}</ol>
          </div>
        </article>
      ))}
      <section className="page wrap duo">
        <div><h2>{tx({ id: "Gulai, kalio, rendang", en: "Gulai, kalio, rendang" })}</h2><p>{tx({ id: "Ketiganya bisa berawal dari santan dan bumbu yang mirip. Gulai masih berkuah. Kalio lebih kental dan cokelat muda. Rendang dimasak terus sampai santannya mengering dan dagingnya menghitam.", en: "All three can start from coconut milk and similar spices. Gulai stays saucy. Kalio is thicker and light brown. Rendang keeps cooking until the coconut milk dries up and the beef turns dark." })}</p></div>
        <div><h2>{tx({ id: "Asam jawa atau asam kandis?", en: "Tamarind or asam kandis?" })}</h2><p>{tx({ id: "Asam jawa adalah daging buah polong: dilarutkan lalu disaring. Asam kandis adalah kulit buah kering: dimasukkan utuh lalu diangkat. Rasa asamnya berbeda, jadi jangan ditukar satu banding satu.", en: "Tamarind is pulp from a pod: dissolve it, then strain. Asam kandis is a dried fruit rind: drop it in whole and lift it out. They sour a dish differently, so don’t swap them one for one." })}</p></div>
      </section>
    </>
  );
}
