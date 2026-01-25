export interface Product {
  id: string;
  name: string;
  price: string;
  description: string;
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
      viewDetails: "View Details",
      modal: {
        priceLabel: "Price",
        descLabel: "Description",
        askAi: "Ask AI",
        contactOrder: "Order via WhatsApp",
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
      viewDetails: "Lihat Detail",
      modal: {
        priceLabel: "Harga",
        descLabel: "Deskripsi",
        askAi: "Tanya AI",
        contactOrder: "Pesan via WhatsApp",
        close: "Tutup"
      }
    }
  },
};

export const products: Product[] = [
  {
    id: "asam_kandis",
    name: "Asam Kandis",
    price: "",
    description: "Asam Kandis asli Sumatera yang dikeringkan sempurna. Memberikan rasa asam segar yang khas dan warna gelap alami pada masakan gulai dan rendang Anda. Dipetik dari buah Garcinia xanthochymus pilihan.",
    images: ["/assets/asam_kandis.webp", "/assets/asam_kandis_karung.webp", "/assets/asam_kandis_size.webp"]
  },
  {
    id: "asam_kunci",
    name: "Asam Kunci",
    price: "",
    description: "Rempah temu kunci berkualitas tinggi dengan aroma yang kuat dan segar. Sangat cocok untuk masakan sayur bening, olahan ikan, dan bumbu tradisional lainnya untuk menghilangkan bau amis.",
    images: ["/assets/asam_kunci.webp", "/assets/asam_kunci_behind.webp", "/assets/asam_kunci_set.webp", "/assets/asam_kunci_side.webp"]
  },
  {
    id: "asam_nanas",
    name: "Asam Nanas",
    price: "",
    description: "Potongan asam nanas kering yang memberikan sensasi asam manis alami. Diproses secara higienis untuk menjaga kualitas rasa dan ketahanan simpan.",
    images: ["/assets/asam_nanas.webp", "/assets/asam_nanas_behind.webp", "/assets/asam_nanas_top.webp"]
  },
  {
    id: "bumbu_cap_rumah_minang",
    name: "Bumbu Cap Rumah Minang",
    price: "",
    description: "Racikan bumbu serbaguna khas Rumah Minang. Dibuat dari campuran rempah-rempah rahasia keluarga yang menghasilkan aroma gulai kental yang menggugah selera.",
    images: ["/assets/bumbu_cap_rumah_minang.webp"]
  },
  {
    id: "bumbu_gulai_aroma_spesial",
    name: "Bumbu Gulai Aroma Spesial",
    price: "",
    description: "Campuran rempah premium khusus untuk Gulai. Memiliki profil aroma yang lebih tajam dan kompleks, cocok untuk gulai ayam, ikan, maupun nangka kapau.",
    images: ["/assets/bumbu_gulai_aroma_spesial.webp", "/assets/bumbu_gulai_aroma_spesial_2.webp"]
  },
  {
    id: "bumbu_gulai_tjik_oneh",
    name: "Bumbu Gulai Tjik Oneh",
    price: "",
    description: "Bumbu legendaris 'Tjik Oneh' yang dikenal kehalusannya. Menghadirkan cita rasa gulai klasik Padang yang creamy dan gurih tanpa rasa pedas yang berlebihan.",
    images: ["/assets/bumbu_gulai_tjik_oneh.webp"]
  },
  {
    id: "bumbu_gule_tjik_oneh",
    name: "Bumbu Gule Tjik Oneh",
    price: "",
    description: "Varian bumbu gule dengan karakter rempah Jawa-Sumatera yang seimbang. Cocok untuk olahan daging kambing maupun sapi dengan kuah santan encer maupun kental.",
    images: ["/assets/bumbu_gule_tjik_oneh.webp"]
  },
  {
    id: "bumbu_kambing_cap_udang",
    name: "Bumbu Kambing Cap Udang",
    price: "",
    description: "Spesialis bumbu olahan daging kambing. Efektif menghilangkan aroma prengus pada daging dan memberikan rasa kari yang kuat dan pedas hangat.",
    images: ["/assets/bumbu_kambing_cap_udang.webp", "/assets/bumbu_kambing_cap_udang_behin.webp", "/assets/bumbu_kambing_cap_udang_behind_2.webp", "/assets/bumbu_kambing_cap_udang_sid.webp"]
  },
  {
    id: "bumbu_rendang_aroma_spesial",
    name: "Bumbu Rendang Aroma Spesial",
    price: "",
    description: "Raja segala bumbu. Racikan spesial untuk Rendang dengan komposisi lengkuas, serai, dan rempah kering yang pas untuk proses 'marandang' yang lama hingga menghasilkan dedak rendang yang hitam berminyak.",
    images: ["/assets/bumbu_rendang_aroma_spesial.webp", "/assets/bumbu_rendang_aroma_spesial_behind.webp"]
  },
  {
    id: "bumbu_rendang_tjik_oneh",
    name: "Bumbu Rendang Tjik Oneh",
    price: "",
    description: "Bumbu rendang versi Tjik Oneh yang lebih menonjolkan rasa manis-gurih kelapa dan rempah kayu manis serta pala. Favorit keluarga.",
    images: ["/assets/bumbu_rendang_tjik_oneh.webp"]
  },
  {
    id: "bumbu_salero_padang",
    name: "Bumbu Salero Padang",
    price: "",
    description: "Bumbu instan siap pakai untuk masakan sehari-hari dengan cita rasa Salero Padang. Praktis, higienis, dan dijamin lamak bana.",
    images: ["/assets/bumbu_salero_padang.webp", "/assets/bumbu_salero_padang_2.webp"]
  }
];