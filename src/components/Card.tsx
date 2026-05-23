"use client";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/data";
import { useLang } from "@/lib/i18n";
import Etiket from "./Etiket";

/** Sampul gambar; foto asli tersingkap dari bawah saat disentuh kursor atau fokus. */
export default function Card({ p }: { p: Product }) {
  const { tx } = useLang();
  return (
    <Link href={`/produk/${p.id}`} className="card" draggable={false}>
      <span className="pic"><Etiket product={p} /><span className="real"><Image src={p.images[0]} alt="" fill sizes="(max-width:700px) 45vw, 280px" draggable={false} /></span></span>
      <b>{p.name}</b><span>{tx(p.what)}</span>
    </Link>
  );
}
