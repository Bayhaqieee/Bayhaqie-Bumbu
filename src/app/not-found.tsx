import Link from "next/link";
export default function NotFound() {
  return <section className="page wrap"><h1>Halaman tidak ada</h1><p className="lead">Tautannya mungkin sudah berubah. This page doesn’t exist.</p><p><Link className="btn" href="/produk">Lihat produk / See products</Link></p></section>;
}
