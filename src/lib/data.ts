import type { Bi } from "./i18n";
import type { EmblemName } from "./art";

export const WA = "6285128015159";
export const WA_SHOW = "+62 851-2801-5159";
export const SHOPEE = "https://shopee.co.id/duta_5910";
export const wa = (text: string) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
/** Pesan siap kirim untuk meminta foto asli barangnya */
export const waPhoto = (names: string[], tx: (b: Bi) => string) => {
  const list = names.join(", ");
  return wa(tx(list
    ? { id: `Halo Bayhaqie Bumbu, saya mau lihat foto asli barang ini: ${list}. Boleh dikirim foto terbaru, ukuran kemasan, dan stoknya? Terima kasih.`, en: `Hello Bayhaqie Bumbu, I’d like to see real photos of: ${list}. Could you send recent photos, the pack sizes and what’s in stock? Thank you.` }
    : { id: "Halo Bayhaqie Bumbu, saya mau lihat foto asli rempah keringnya. Boleh dikirim foto terbaru, ukuran kemasan, dan stoknya? Terima kasih.", en: "Hello Bayhaqie Bumbu, I’d like to see real photos of your dry spices. Could you send recent photos, the pack sizes and what’s in stock? Thank you." }));
};

export type Kind = "asam" | "racikan" | "utuh";
export const KINDS: { id: Kind; name: Bi }[] = [
  { id: "asam", name: { id: "Asam", en: "Souring" } },
  { id: "racikan", name: { id: "Bumbu racikan", en: "Spice blends" } },
  { id: "utuh", name: { id: "Rempah utuh", en: "Whole spices" } },
];

export interface Label { bg: string; ink: string; emblem: EmblemName; brand: string; title: string; dark?: boolean }
export interface Product {
  id: string;
  name: string;
  what: Bi;
  about: Bi;
  use: Bi;
  kind: Kind;
  dishes: string[];
  /** Gram per kemasan, hanya bila tercetak di kemasan. */
  grams?: number;
  pack?: Bi;
  composition?: Bi;
  maker?: string;
  /** Kemasan menulis "dikemas oleh", bukan "diproduksi oleh". */
  packed?: boolean;
  /** Nomor dan logo yang tercetak di kemasan; masa berlakunya perlu dipastikan pemilik. */
  marks?: Bi;
  label: Label;
  images: string[];
  /** Diisi dari Shopee Open API setelah prototipe disetujui. */
}
const img = (...n: string[]) => n.map((x) => `/assets/${x}.webp`);
const MIX: Bi = {
  id: "Ketumbar, jintan, adas manis, cengkih, pala, lada, kapulaga, cabai jawa, pekak (bunga lawang), kayu manis, kayu masohi, dan lainnya (lihat kemasan).",
  en: "Coriander, cumin, fennel, clove, nutmeg, pepper, cardamom, Javanese long pepper, star anise, cinnamon, massoia bark and others (see pack).",
};

/* Keterangan di bawah dibaca dari foto kemasan. Yang tidak tercetak tidak ditulis sebagai fakta. */
export const products: Product[] = [
  {
    id: "asam_kandis", name: "Asam Kandis", kind: "asam", dishes: ["gulai", "asampadeh"],
    what: { id: "Kulit buah asam kandis kering", en: "Dried garcinia rind (asam kandis)" },
    about: { id: "Potongan kering berwarna gelap yang memberi rasa asam pada masakan Minang. Berbeda dari asam jawa: dimasukkan utuh dan tidak perlu disaring.", en: "Dark dried pieces that bring the sour note to Minang cooking. Unlike tamarind, it goes in whole and needs no straining." },
    use: { id: "Masukkan beberapa keping langsung ke kuah gulai atau asam padeh, lalu angkat bila asamnya sudah cukup.", en: "Drop a few pieces straight into the simmering sauce and lift them out once it is sour enough." },
    label: { bg: "#3a1d16", ink: "#ff7443", emblem: "kandis", brand: "", title: "Asam Kandis", dark: true },
    images: img("asam_kandis_karung", "asam_kandis", "asam_kandis_size"),
  },
  {
    id: "asam_kunci", name: "Asam Jawa Cap Kunci", kind: "asam", dishes: ["asem", "rujak"],
    what: { id: "Asam jawa, 60 butir, dibungkus satu per satu", en: "Tamarind, 60 individually wrapped pieces" },
    about: { id: "Asam jawa yang dibungkus satu per satu, tersusun dalam lima lajur, masing-masing berisi dua belas butir. Buka seperlunya, sisanya tetap terbungkus.", en: "Tamarind wrapped piece by piece, packed as five strips of twelve. Open what you need and the rest stay wrapped." },
    use: { id: "Mulai dari satu butir, tambah sesuai selera. Larutkan dalam sedikit air hangat, remas, saring, lalu tuang ke sayur asem, sambal, atau bumbu rujak.", en: "Start with one piece and add to taste. Soften it in a little warm water, squeeze, strain, then add it to soups, sambal or dressings." },
    pack: { id: "5 × 12 butir", en: "5 × 12 pieces" },
    label: { bg: "#ffc21a", ink: "#d92b1c", emblem: "kunci", brand: "Cap Kunci", title: "Asam Jawa" },
    images: img("asam_kunci", "asam_kunci_behind", "asam_kunci_set", "asam_kunci_side"),
  },
  {
    id: "asam_nanas", name: "Asam Madura Cap Nanas", kind: "asam", dishes: ["asem", "rujak"],
    what: { id: "Asam jawa Madura dalam satu blok", en: "Madura tamarind in one block" },
    about: { id: "Namanya Cap Nanas, isinya asam jawa. Bentuknya blok padat, cocok bila Anda memasak dalam jumlah banyak dan ingin menakar sendiri.", en: "Pineapple is the brand, tamarind is what’s inside. It comes as one dense block, handy when you cook big batches and measure your own." },
    use: { id: "Cubit sesuai kebutuhan, larutkan dengan air hangat, lalu saring biji dan seratnya.", en: "Pinch off what you need, dissolve in warm water, then strain out seeds and fibre." },
    maker: "Usaha Mandiri, Jakarta", packed: true, marks: { id: "Tertulis “Halal” di kemasan", en: "“Halal” is printed on the pack" },
    label: { bg: "#ffe768", ink: "#e4571b", emblem: "nanas", brand: "Cap Nanas", title: "Asam Madura" },
    images: img("asam_nanas", "asam_nanas_behind", "asam_nanas_top"),
  },
  {
    id: "bumbu_rendang_aroma_spesial", name: "Bumbu Rendang Aroma Spesial", kind: "racikan", dishes: ["rendang"], grams: 250,
    what: { id: "Racikan bubuk untuk rendang", en: "Ground spice blend for rendang" },
    about: { id: "Rempah keringnya sudah lengkap dalam satu kotak. Anda tinggal menyiapkan bumbu segar, santan, dan daging.", en: "All the dry spices in one box. You add the fresh aromatics, coconut milk and beef." },
    use: { id: "Dua sendok makan untuk 1,2 kg daging.", en: "Two tablespoons for 1.2 kg of meat." },
    composition: MIX, maker: "UD Inti Sari Rasa, Jakarta", marks: { id: "P-IRT 211317201217, logo halal", en: "P-IRT 211317201217, halal logo" },
    label: { bg: "#bba8ff", ink: "#43209a", emblem: "gadang", brand: "Aroma Spesial", title: "Rendang" },
    images: img("bumbu_rendang_aroma_spesial", "bumbu_rendang_aroma_spesial_behind"),
  },
  {
    id: "bumbu_gulai_aroma_spesial", name: "Bumbu Gulai Aroma Spesial", kind: "racikan", dishes: ["gulai"], grams: 250,
    what: { id: "Racikan bubuk untuk gulai", en: "Ground spice blend for gulai curry" },
    about: { id: "Untuk gulai kambing, sapi, atau ayam. Mirip racikan rendangnya, dengan tambahan halba (kelabat).", en: "For goat, beef or chicken gulai. Close to the rendang blend, with fenugreek added." },
    use: { id: "Dua sendok makan untuk 1 kg daging.", en: "Two tablespoons for 1 kg of meat." },
    composition: { id: MIX.id.replace("lada,", "lada, halba (kelabat),"), en: MIX.en.replace("pepper,", "pepper, fenugreek,") }, maker: "UD Inti Sari Rasa, Jakarta", marks: { id: "P-IRT 211317201217, logo halal", en: "P-IRT 211317201217, halal logo" },
    label: { bg: "#ff9d66", ink: "#96141a", emblem: "gadang", brand: "Aroma Spesial", title: "Gulai" },
    images: img("bumbu_gulai_aroma_spesial", "bumbu_gulai_aroma_spesial_2"),
  },
  {
    id: "bumbu_kambing_cap_udang", name: "Bumbu Kambing Cap Udang", kind: "racikan", dishes: ["sate", "gulai", "rendang"], grams: 1000,
    what: { id: "Racikan bubuk 1 kg untuk dapur besar", en: "1 kg ground blend for busy kitchens" },
    about: { id: "Udang hanya mereknya. Isinya racikan rempah untuk daging kambing, juga bisa untuk sate, rendang, ayam, sapi, dan gulai nangka.", en: "The prawns are only the brand. Inside is a spice blend for goat that also suits satay, rendang, chicken, beef and jackfruit gulai." },
    use: { id: "Tumis bersama bumbu halus sampai harum, masukkan daging, lalu tuang santan perlahan.", en: "Fry with the fresh paste until fragrant, add the meat, then pour in coconut milk slowly." },
    maker: "PT Abro Prima Makmur, Pariaman", marks: { id: "BPOM RI MD 255603001104, logo halal", en: "BPOM RI MD 255603001104, halal logo" },
    label: { bg: "#cfe83a", ink: "#d92b1c", emblem: "udang", brand: "Cap Udang", title: "Kambing" },
    images: img("bumbu_kambing_cap_udang", "bumbu_kambing_cap_udang_behin", "bumbu_kambing_cap_udang_behind_2", "bumbu_kambing_cap_udang_sid"),
  },
  {
    id: "bumbu_rendang_tjik_oneh", name: "Bumbu Rendang Istimewa Tjik Oneh", kind: "racikan", dishes: ["rendang"],
    what: { id: "Bumbu rendang dalam amplop kertas", en: "Rendang spice in a paper envelope" },
    about: { id: "Kemasannya masih amplop kertas cokelat dengan cap tinta, dari Jatinegara. Tinggal ditambah bumbu segar dan santan.", en: "Still sold in brown paper envelopes with an ink stamp, from Jatinegara in Jakarta. Add fresh aromatics and coconut milk." },
    use: { id: "Tambahkan bawang merah, bawang putih, cabai, santan, daun kunyit, daun jeruk, dan serai.", en: "Add shallots, garlic, chilli, coconut milk, turmeric leaf, lime leaf and lemongrass." },
    maker: "Tjik Oneh, Jatinegara",
    label: { bg: "#eeb25f", ink: "#2b2350", emblem: "mangkuk", brand: "Tjik Oneh", title: "Rendang" },
    images: img("bumbu_rendang_tjik_oneh"),
  },
  {
    id: "bumbu_gule_tjik_oneh", name: "Bumbu Gule Istimewa Tjik Oneh", kind: "racikan", dishes: ["gulai"],
    what: { id: "Bumbu gule untuk segala daging", en: "Gule spice for any meat" },
    about: { id: "Saudara dari bumbu rendang Tjik Oneh, untuk gule kambing, sapi, dan ayam.", en: "The sibling of the Tjik Oneh rendang spice, for goat, beef and chicken gule." },
    use: { id: "Tumis bersama bumbu halus, masukkan daging, lalu santan.", en: "Fry with your fresh paste, add the meat, then coconut milk." },
    maker: "Tjik Oneh, Jatinegara",
    label: { bg: "#ffdcab", ink: "#7a3413", emblem: "mangkuk", brand: "Tjik Oneh", title: "Gule" },
    images: img("bumbu_gule_tjik_oneh"),
  },
  {
    id: "bumbu_gulai_tjik_oneh", name: "Tjik Oneh Gule dan Rendang", kind: "racikan", dishes: ["gulai", "rendang"],
    what: { id: "Dua bumbu Tjik Oneh berdampingan", en: "Both Tjik Oneh spices side by side" },
    about: { id: "Bumbu gule dan bumbu rendang Tjik Oneh, untuk dapur yang memasak keduanya.", en: "The gule and rendang spices together, for kitchens that cook both." },
    use: { id: "Pakai amplop gule untuk kuah, amplop rendang untuk masakan kering.", en: "Use the gule envelope for saucy dishes and the rendang one for dry-cooked beef." },
    maker: "Tjik Oneh, Jatinegara",
    label: { bg: "#ff9ecb", ink: "#7a1240", emblem: "mangkuk", brand: "Tjik Oneh", title: "Gule & Rendang" },
    images: img("bumbu_gulai_tjik_oneh"),
  },
  {
    id: "bumbu_cap_rumah_minang", name: "Bumbu Masak Cap Rumah Minang", kind: "racikan", dishes: ["opor", "gulai", "rendang", "semur", "soto", "sop"],
    what: { id: "Renceng saset untuk enam masakan", en: "Hanging sachets for six dishes" },
    about: { id: "Satu saset, satu masakan: opor, gulai, rendang, semur, soto, dan sop. Digantung di warung, disobek saat dibeli.", en: "One sachet, one dish: opor, gulai, rendang, semur, soto and sop. Shops hang them up and tear one off per customer." },
    use: { id: "Pilih saset sesuai masakan, tumis bersama bumbu segar.", en: "Pick the sachet for your dish and fry it with fresh aromatics." },
    maker: "St. Sulaiman",
    label: { bg: "#74dd9b", ink: "#0d4a2a", emblem: "gadang", brand: "Cap Rumah Minang", title: "Bumbu Masak" },
    images: img("bumbu_cap_rumah_minang"),
  },
  {
    id: "bumbu_salero_padang", name: "Rempah Salero Padang", kind: "utuh", dishes: ["gulai", "rendang", "soto"],
    what: { id: "Kartu gantung rempah utuh", en: "Hanging cards of whole spices" },
    about: { id: "Rempah utuh dalam kantong kecil. Satu kartu berisi satu jenis, antara lain bunga lawang, kayu manis, dan kapulaga.", en: "Whole spices in small pouches. Each card holds one spice, such as star anise, cinnamon or cardamom." },
    use: { id: "Sangrai atau tumis utuh sebentar sebelum kuah masuk.", en: "Toast or fry briefly, whole, before the liquid goes in." },
    label: { bg: "#93cbff", ink: "#c2191f", emblem: "pekak", brand: "Salero Padang", title: "Rempah Utuh" },
    images: img("bumbu_salero_padang_2", "bumbu_salero_padang"),
  },
];
export const byId = (id: string) => products.find((p) => p.id === id);

export const DISHES: { id: string; name: Bi; note: Bi }[] = [
  { id: "rendang", name: { id: "Rendang", en: "Rendang" }, note: { id: "Dimasak lama sampai santannya kering dan daging menghitam.", en: "Cooked down for hours until the coconut milk dries and the beef turns dark." } },
  { id: "gulai", name: { id: "Gulai", en: "Gulai" }, note: { id: "Berkuah santan kuning, untuk kambing, sapi, ayam, atau nangka.", en: "A golden coconut curry for goat, beef, chicken or jackfruit." } },
  { id: "asampadeh", name: { id: "Asam padeh", en: "Asam padeh" }, note: { id: "Ikan asam pedas tanpa santan. Asam kandis yang memberi rasanya.", en: "Hot and sour fish with no coconut milk. Asam kandis does the souring." } },
  { id: "asem", name: { id: "Sayur asem", en: "Sayur asem" }, note: { id: "Sayur berkuah segar dengan rasa asam jawa.", en: "A clear, bright vegetable soup soured with tamarind." } },
  { id: "rujak", name: { id: "Sambal dan rujak", en: "Sambal and rujak" }, note: { id: "Asam jawa menyeimbangkan gula merah dan cabai.", en: "Tamarind balances palm sugar and chilli." } },
  { id: "sate", name: { id: "Sate kambing", en: "Goat satay" }, note: { id: "Bumbui dagingnya dulu, baru dibakar.", en: "Season the meat first, then grill." } },
  { id: "soto", name: { id: "Soto", en: "Soto" }, note: { id: "Kuah kaldu berempah untuk sarapan sampai makan malam.", en: "Spiced broth, good from breakfast to dinner." } },
  { id: "opor", name: { id: "Opor", en: "Opor" }, note: { id: "Ayam dalam santan putih yang lembut.", en: "Chicken in a mild white coconut sauce." } },
  { id: "semur", name: { id: "Semur", en: "Semur" }, note: { id: "Daging manis gurih dengan kecap.", en: "Meat braised sweet and savoury in kecap." } },
  { id: "sop", name: { id: "Sop", en: "Sop" }, note: { id: "Kuah bening dengan pala dan lada.", en: "Clear soup with nutmeg and pepper." } },
];

export interface Recipe { id: string; title: Bi; from: string; product: string; serve: Bi; fresh: Bi[]; steps: Bi[] }
/* Resep diambil dari petunjuk di belakang kemasan, dirapikan bahasanya. */
export const recipes: Recipe[] = [
  {
    id: "rendang", title: { id: "Rendang daging", en: "Beef rendang" }, from: "Aroma Spesial", product: "bumbu_rendang_aroma_spesial",
    serve: { id: "1,2 kg daging, 2 sendok makan bumbu", en: "1.2 kg beef, 2 tablespoons of spice" },
    fresh: [
      { id: "Bawang merah dan bawang putih", en: "Shallots and garlic" }, { id: "Jahe, lengkuas, cabai", en: "Ginger, galangal, chilli" },
      { id: "Daun kunyit, daun jeruk, daun salam, serai", en: "Turmeric leaf, lime leaf, Indonesian bay leaf, lemongrass" }, { id: "Santan", en: "Coconut milk" },
    ],
    steps: [
      { id: "Campur bawang merah, bawang putih, jahe, cabai, dan lengkuas yang sudah dihaluskan.", en: "Grind and mix the shallots, garlic, ginger, chilli and galangal." },
      { id: "Masukkan daun kunyit, daun jeruk, daun salam, dan serai.", en: "Add the turmeric leaf, lime leaf, bay leaf and lemongrass." },
      { id: "Masukkan dua sendok makan bumbu, aduk rata.", en: "Stir in two tablespoons of the spice." },
      { id: "Tuang santan, masukkan daging, masak dengan api sedang.", en: "Pour in the coconut milk, add the beef and cook over medium heat." },
    ],
  },
  {
    id: "gulai", title: { id: "Gulai kambing, sapi, atau ayam", en: "Goat, beef or chicken gulai" }, from: "Aroma Spesial", product: "bumbu_gulai_aroma_spesial",
    serve: { id: "1 kg daging, 2 sendok makan bumbu", en: "1 kg meat, 2 tablespoons of spice" },
    fresh: [
      { id: "Bawang merah iris, bawang putih", en: "Sliced shallots, garlic" }, { id: "Jahe, kunyit, lengkuas, cabai", en: "Ginger, turmeric, galangal, chilli" },
      { id: "Daun kunyit, daun jeruk, daun salam, serai", en: "Turmeric leaf, lime leaf, Indonesian bay leaf, lemongrass" }, { id: "Santan", en: "Coconut milk" },
    ],
    steps: [
      { id: "Tumis bawang merah, semua daun, serai, dan lengkuas.", en: "Fry the shallots, all the leaves, lemongrass and galangal." },
      { id: "Masukkan bumbu Aroma Spesial sampai harum.", en: "Add the Aroma Spesial spice and fry until fragrant." },
      { id: "Masukkan bawang putih, jahe, kunyit, cabai, lalu daging.", en: "Add the garlic, ginger, turmeric and chilli, then the meat." },
      { id: "Tuang santan. Balik daging perlahan sesekali sampai empuk.", en: "Pour in the coconut milk. Turn the meat gently now and then until tender." },
    ],
  },
  {
    id: "kambing", title: { id: "Gulai kambing Cap Udang", en: "Cap Udang goat gulai" }, from: "Cap Udang", product: "bumbu_kambing_cap_udang",
    serve: { id: "Daging kambing, takaran bumbu sesuai selera", en: "Goat meat, spice to taste" },
    fresh: [
      { id: "Bawang merah, bawang putih, lengkuas, jahe", en: "Shallots, garlic, galangal, ginger" },
      { id: "Daun kunyit, daun jeruk, serai, cabai", en: "Turmeric leaf, lime leaf, lemongrass, chilli" }, { id: "Santan", en: "Coconut milk" },
    ],
    steps: [
      { id: "Giling halus bawang merah, bawang putih, lengkuas, dan jahe.", en: "Grind the shallots, garlic, galangal and ginger to a paste." },
      { id: "Tumis bersama daun kunyit, daun jeruk, serai, cabai, dan Bumbu Kambing Cap Udang sampai harum.", en: "Fry it with the turmeric leaf, lime leaf, lemongrass, chilli and the Cap Udang spice until fragrant." },
      { id: "Masukkan potongan daging satu per satu sambil terus diaduk sampai berbalut bumbu.", en: "Add the meat piece by piece, stirring until every piece is coated." },
      { id: "Tuang santan perlahan dan aduk sampai daging empuk dan matang.", en: "Pour in the coconut milk slowly and stir until the meat is tender." },
    ],
  },
];
