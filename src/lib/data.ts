export interface Product {
  id: string;
  name: string;
  price: string;
  images: string[];
}

export const products: Product[] = [
  {
    id: "asam_kandis",
    name: "Asam Kandis",
    price: "Contact for Price",
    images: ["/assets/asam_kandis.webp", "/assets/asam_kandis_karung.webp"]
  },
  {
    id: "asam_kunci",
    name: "Asam Kunci",
    price: "Contact for Price",
    images: ["/assets/asam_kunci.webp", "/assets/asam_kunci_set.webp"]
  },
  {
    id: "bumbu_rendang_spesial",
    name: "Bumbu Rendang Aroma Spesial",
    price: "Rp 25.000",
    images: ["/assets/bumbu_rendang_aroma_spesial.webp"]
  },
  {
    id: "bumbu_gulai_minang",
    name: "Bumbu Gulai Cap Rumah Minang",
    price: "Rp 20.000",
    images: ["/assets/bumbu_cap_rumah_minang.webp"]
  },
  {
    id: "bumbu_kambing",
    name: "Bumbu Kambing Cap Udang",
    price: "Rp 22.000",
    images: ["/assets/bumbu_kambing_cap_udang.webp"]
  }
];