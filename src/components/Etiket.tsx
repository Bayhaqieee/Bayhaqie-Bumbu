import type { Product } from "@/lib/data";
import { emblem } from "@/lib/art";

const SCALE = { kunci: 0.92, nanas: 0.92, udang: 0.98, gadang: 0.8, mangkuk: 1, pekak: 1.25, kandis: 1.05 };
/** Isi sampul pada bidang 300 × 380: satu warna, lambang merek, dan nama. */
export function EtiketArt({ product }: { product: Product }) {
  const { label: l } = product, ink = l.dark ? "#fffbe6" : "#17100e";
  return (
    <>
      <rect width="300" height="380" rx="22" fill={l.bg} />
      <g transform={`translate(150 ${l.emblem === "gadang" ? 176 : l.emblem === "nanas" ? 166 : 164})`}>
        <g className="e-emblem" dangerouslySetInnerHTML={{ __html: `<g transform="scale(${SCALE[l.emblem]})">${emblem(l.emblem, l.ink, l.bg)}</g>` }} />
      </g>
      <text x="20" y="34" fill={ink} className="e-brand">{l.brand}</text>
      <text x="19" y="354" fill={ink} className="e-title" fontSize={Math.min(47, 262 / (l.title.length * 0.56))}>{l.title}</text>
    </>
  );
}
export default function Etiket({ product, className = "" }: { product: Product; className?: string }) {
  return <svg viewBox="0 0 300 380" className={`etiket ${className}`} role="img" aria-label={product.name}><EtiketArt product={product} /></svg>;
}
