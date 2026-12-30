import type { Bi } from "./i18n";

/*
 * Rempah kering. Pemilik sudah memastikan ke-18 jenisnya dijual. Ukuran dan harga ditanyakan lewat WhatsApp.
 * Gambarnya ilustrasi vektor dari spice.ts, bukan foto barang.
 */
export type Part = "biji" | "buah" | "batang" | "rimpang" | "daun";
export const PARTS: { id: Part; name: Bi }[] = [
  { id: "biji", name: { id: "Biji", en: "Seeds" } }, { id: "buah", name: { id: "Buah dan bunga", en: "Fruit and flowers" } }, { id: "batang", name: { id: "Kulit kayu", en: "Bark" } },
  { id: "rimpang", name: { id: "Rimpang", en: "Roots" } }, { id: "daun", name: { id: "Daun", en: "Leaves" } },
];
/** Empat gaya poster bergerak: pita melingkar, deret kata, tumpukan kata, huruf raksasa. */
export type Style = "band" | "rows" | "burst" | "giant";
export interface Dry { id: string; name: Bi; part: Part; use: Bi; style: Style; bg: string; c: string }
const d = (id: string, nid: string, nen: string, part: Part, uid: string, uen: string, style: Style, bg: string, c: string): Dry => ({ id, name: { id: nid, en: nen }, part, use: { id: uid, en: uen }, style, bg, c });

export const DRY: Dry[] = [
  d("ketumbar", "Ketumbar", "Coriander seed", "biji", "Dasar gulai, rendang, dan tempe goreng", "The base of gulai, rendang and fried tempeh", "rows", "#c9b8ff", "#4a22c9"),
  d("cabai-kering", "Cabai kering", "Dried chilli", "buah", "Warna dan pedas untuk rendang dan balado", "Colour and heat for rendang and balado", "band", "#ffe9c4", "#0f7d74"),
  d("kapulaga", "Kapulaga", "Cardamom", "buah", "Harum untuk gulai, kari, dan minuman hangat", "Fragrance for gulai, curry and warm drinks", "burst", "#ff8a5c", "#ffe9a8"),
  d("kayu-manis", "Kayu manis", "Cinnamon", "batang", "Gulai, semur, kue, dan wedang", "Gulai, semur, baking and hot drinks", "giant", "#8fe3b0", "#0d5a3c"),
  d("lada-hitam", "Lada hitam", "Black pepper", "biji", "Daging panggang dan saus lada hitam", "Grilled meat and black pepper sauce", "rows", "#ffc21a", "#ff5436"),
  d("bunga-lawang", "Bunga lawang", "Star anise", "buah", "Rendang, soto, dan semur", "Rendang, soto and semur", "burst", "#a9d4ff", "#1f3fd1"),
  d("cengkih", "Cengkih", "Clove", "buah", "Semur, gulai, dan kue kering", "Semur, gulai and biscuits", "band", "#ffe768", "#d8321a"),
  d("jintan", "Jintan", "Cumin", "biji", "Teman ketumbar untuk gulai dan sate", "Coriander’s partner in gulai and satay", "giant", "#d5f04a", "#1c6b3a"),
  d("pala", "Pala", "Nutmeg", "biji", "Sop, semur, dan rendang", "Soups, semur and rendang", "burst", "#1fa56b", "#ffe768"),
  d("kunyit", "Kunyit kering", "Dried turmeric", "rimpang", "Warna kuning gulai dan soto", "The gold in gulai and soto", "band", "#ffb3d6", "#6a1fb0"),
  d("daun-salam", "Daun salam kering", "Dried Indonesian bay leaf", "daun", "Nasi, sayur, dan rendang", "Rice, vegetables and rendang", "giant", "#ff7443", "#fff0c9"),
  d("kemiri", "Kemiri", "Candlenut", "biji", "Mengentalkan gulai dan opor", "Thickens gulai and opor", "rows", "#7fa6ff", "#fff3cf"),
  d("lada-putih", "Lada putih", "White pepper", "biji", "Sop, soto, dan tumisan", "Soups, soto and stir-fries", "giant", "#ee4c34", "#ffd34d"),
  d("adas-manis", "Adas manis", "Fennel seed", "biji", "Wangi khas gulai dan kari", "The sweet note in gulai and curry", "band", "#bba8ff", "#17100e"),
  d("jahe", "Jahe kering", "Dried ginger", "rimpang", "Wedang, gulai, dan bumbu halus", "Hot drinks, gulai and spice pastes", "burst", "#5cd6c4", "#0b4a5c"),
  d("cabai-jawa", "Cabai jawa", "Javanese long pepper", "buah", "Pedas hangat untuk rendang dan jamu", "Warm heat for rendang and jamu", "rows", "#ffdcab", "#e4371f"),
  d("kelabat", "Kelabat", "Fenugreek", "biji", "Kari dan gulai ala Melayu", "Malay-style curry and gulai", "giant", "#cfe0ff", "#2b3fd6"),
  d("lengkuas", "Lengkuas kering", "Dried galangal", "rimpang", "Rendang, soto, dan ayam ungkep", "Rendang, soto and braised chicken", "band", "#74dd9b", "#e8345f"),
];
export const dryById = (id: string) => DRY.find((x) => x.id === id);
