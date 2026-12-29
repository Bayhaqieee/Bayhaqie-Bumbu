import type { MetadataRoute } from "next";
import { products } from "@/lib/data";
const B = "https://bayhaqie-bumbu.vercel.app";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/produk", "/rempah", "/resep", "/ongkir", "/grosir", "/tentang", "/kontak", ...products.map((p) => `/produk/${p.id}`)].map((p) => ({ url: B + p }));
}
