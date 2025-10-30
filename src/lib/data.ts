export interface Product {
  id: string;
  name: string;
  price: string;
  images: string[];
}

export const content = {
  en: {
    nav: {
      shopee: "Shopee",
      whatsapp: "WhatsApp",
    },
    hero: {
      tag: "Est. 2025 • Authentic Minang Taste",
      titleStart: "The Soul of",
      titleHighlight: "Indonesian",
      titleEnd: "Cuisine",
      description: "Premium spices rooted in Minangkabau tradition. We bring the authentic aroma of Padang directly to your kitchen.",
      ctaExplore: "Explore Spices",
      ctaContact: "Contact Supplier",
    },
    sections: {
      featuredTitle: "Our Heritage",
      featuredDesc: "Authentic spices processed with traditional methods.",
      catalogTitle: "Complete Catalogue",
    },
    footer: {
      aboutTitle: "Bayhaqie Bumbu",
      aboutDesc: "Serving authentic Minangkabau spices to households and restaurants across Indonesia. Quality and tradition in every pack.",
      contactTitle: "Quick Contact",
      marketTitle: "Marketplace",
      marketBtn: "Visit Shopee Store",
      rights: "All rights reserved.",
      location: "East Jakarta, Indonesia",
    },
    product: {
        priceContact: "Contact for Price",
        viewDetails: "View Details"
    }
  },
  id: {
    nav: {
      shopee: "Shopee",
      whatsapp: "WhatsApp",
    },
    hero: {
      tag: "Est. 2025 • Cita Rasa Minang Asli",
      titleStart: "Jiwa Masakan",
      titleHighlight: "Nusantara",
      titleEnd: "",
      description: "Rempah premium yang berakar dari tradisi Minangkabau. Kami menghadirkan aroma otentik Padang langsung ke dapur Anda.",
      ctaExplore: "Lihat Produk",
      ctaContact: "Hubungi Kami",
    },
    sections: {
      featuredTitle: "Warisan Kami",
      featuredDesc: "Rempah asli yang diolah dengan metode tradisional.",
      catalogTitle: "Katalog Lengkap",
    },
    footer: {
      aboutTitle: "Bayhaqie Bumbu",
      aboutDesc: "Menyajikan bumbu Minangkabau otentik untuk rumah tangga dan restoran di seluruh Indonesia. Kualitas dan tradisi di setiap kemasan.",
      contactTitle: "Kontak Cepat",
      marketTitle: "Marketplace",
      marketBtn: "Kunjungi Toko Shopee",
      rights: "Hak cipta dilindungi undang-undang.",
      location: "Jakarta Timur, Indonesia",
    },
    product: {
        priceContact: "Hubungi Admin",
        viewDetails: "Lihat Detail"
    }
  },
};

export const products: Product[] = [
  {
    id: "asam_kandis",
    name: "Asam Kandis",
    price: "",
    images: ["/assets/asam_kandis.webp", "/assets/asam_kandis_karung.webp", "/assets/asam_kandis_size.webp"]
  },
  {
    id: "asam_kunci",
    name: "Asam Kunci",
    price: "",
    images: ["/assets/asam_kunci.webp", "/assets/asam_kunci_behind.webp", "/assets/asam_kunci_set.webp", "/assets/asam_kunci_side.webp"]
  },
  {
    id: "asam_nanas",
    name: "Asam Nanas",
    price: "",
    images: ["/assets/asam_nanas.webp", "/assets/asam_nanas_behind.webp", "/assets/asam_nanas_top.webp"]
  },
  {
    id: "bumbu_cap_rumah_minang",
    name: "Bumbu Cap Rumah Minang",
    price: "",
    images: ["/assets/bumbu_cap_rumah_minang.webp"]
  },
  {
    id: "bumbu_gulai_aroma_spesial",
    name: "Bumbu Gulai Aroma Spesial",
    price: "",
    images: ["/assets/bumbu_gulai_aroma_spesial.webp", "/assets/bumbu_gulai_aroma_spesial_2.webp"]
  },
  {
    id: "bumbu_gulai_tjik_oneh",
    name: "Bumbu Gulai Tjik Oneh",
    price: "",
    images: ["/assets/bumbu_gulai_tjik_oneh.webp"]
  },
  {
    id: "bumbu_gule_tjik_oneh",
    name: "Bumbu Gule Tjik Oneh",
    price: "",
    images: ["/assets/bumbu_gule_tjik_oneh.webp"]
  },
  {
    id: "bumbu_kambing_cap_udang",
    name: "Bumbu Kambing Cap Udang",
    price: "",
    images: ["/assets/bumbu_kambing_cap_udang.webp", "/assets/bumbu_kambing_cap_udang_behin.webp", "/assets/bumbu_kambing_cap_udang_behind_2.webp", "/assets/bumbu_kambing_cap_udang_sid.webp"]
  },
  {
    id: "bumbu_rendang_aroma_spesial",
    name: "Bumbu Rendang Aroma Spesial",
    price: "",
    images: ["/assets/bumbu_rendang_aroma_spesial.webp", "/assets/bumbu_rendang_aroma_spesial_behind.webp"]
  },
  {
    id: "bumbu_rendang_tjik_oneh",
    name: "Bumbu Rendang Tjik Oneh",
    price: "",
    images: ["/assets/bumbu_rendang_tjik_oneh.webp"]
  },
  {
    id: "bumbu_salero_padang",
    name: "Bumbu Salero Padang",
    price: "",
    images: ["/assets/bumbu_salero_padang.webp", "/assets/bumbu_salero_padang_2.webp"]
  }
];