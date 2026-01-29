export interface Product {
  id: string;
  name: string;
  price: string;
  originalPrice?: string; // New: For strikethrough price
  discount?: string;      // New: e.g. "50%"
  sold?: number;          // New: Sold count
  description: string;
  images: string[];
  shopeeLink?: string;    // New: Direct link to product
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
      featuredTitle: "Top Selling Products", // Changed
      featuredDesc: "Our most loved spices by customers across Indonesia.", // Changed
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
      viewDetails: "View Details",
      sold: "sold",
      modal: {
        priceLabel: "Price",
        descLabel: "Description",
        askAi: "Ask AI",
        contactOrder: "Order via WhatsApp",
        buyShopee: "Buy on Shopee", // New
        close: "Close"
      }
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
      featuredTitle: "Produk Terlaris", // Changed
      featuredDesc: "Rempah pilihan yang paling diminati pelanggan kami.", // Changed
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
      viewDetails: "Lihat Detail",
      sold: "terjual",
      modal: {
        priceLabel: "Harga",
        descLabel: "Deskripsi",
        askAi: "Tanya AI",
        contactOrder: "Pesan via WhatsApp",
        buyShopee: "Beli di Shopee", // New
        close: "Tutup"
      }
    }
  },
};

// Fallback static data (kept for the grid section if fetch fails)
export const products: Product[] = [
  {
    id: "asam_kandis",
    name: "Asam Kandis",
    price: "",
    description: "Asam Kandis asli Sumatera yang dikeringkan sempurna. Memberikan rasa asam segar yang khas dan warna gelap alami pada masakan gulai dan rendang Anda.",
    images: ["/assets/asam_kandis.webp", "/assets/asam_kandis_karung.webp", "/assets/asam_kandis_size.webp"]
  },
  {
    id: "asam_kunci",
    name: "Asam Kunci",
    price: "",
    description: "Rempah temu kunci berkualitas tinggi dengan aroma yang kuat dan segar. Sangat cocok untuk masakan sayur bening, olahan ikan, dan bumbu tradisional lainnya.",
    images: ["/assets/asam_kunci.webp", "/assets/asam_kunci_behind.webp", "/assets/asam_kunci_set.webp", "/assets/asam_kunci_side.webp"]
  },
  {
    id: "bumbu_rendang_aroma_spesial",
    name: "Bumbu Rendang Aroma Spesial",
    price: "",
    description: "Raja segala bumbu. Racikan spesial untuk Rendang dengan komposisi lengkuas, serai, dan rempah kering yang pas untuk proses 'marandang' yang lama.",
    images: ["/assets/bumbu_rendang_aroma_spesial.webp", "/assets/bumbu_rendang_aroma_spesial_behind.webp"]
  },
  {
    id: "bumbu_gulai_tjik_oneh",
    name: "Bumbu Gulai Tjik Oneh",
    price: "",
    description: "Bumbu legendaris 'Tjik Oneh' yang dikenal kehalusannya. Menghadirkan cita rasa gulai klasik Padang yang creamy dan gurih.",
    images: ["/assets/bumbu_gulai_tjik_oneh.webp"]
  }
];