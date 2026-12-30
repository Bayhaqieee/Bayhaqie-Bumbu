import type { MetadataRoute } from "next";
import { products } from "@/lib/data";
import { SITE as B } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/produk", "/rempah", "/resep", "/ongkir", "/grosir", "/tentang", "/kontak", ...products.map((p) => `/produk/${p.id}`)].map((p) => ({ url: B + p }));
}
