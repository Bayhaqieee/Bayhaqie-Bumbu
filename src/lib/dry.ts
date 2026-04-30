import type { Bi } from "./i18n";

/*
 * Rempah kering. Daftar ini masih usulan: pemilik perlu memastikan jenis, asal, ukuran, dan harganya.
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
  d("ketumbar", "Ketumbar", "Coriander seed", "biji", "Dasar gulai, rendang, dan tempe goreng", "The base of gulai and rendang", "rows", "#c9b8ff", "#4a22c9"),
  d("lada-hitam", "Lada hitam", "Black pepper", "biji", "Daging panggang dan saus lada hitam", "Grilled meat and black pepper sauce", "rows", "#ffc21a", "#ff5436"),
  d("jintan", "Jintan", "Cumin", "biji", "Teman ketumbar untuk gulai dan sate", "Coriander’s partner in gulai and satay", "giant", "#d5f04a", "#1c6b3a"),
  d("pala", "Pala", "Nutmeg", "biji", "Sop, semur, dan rendang", "Soups, semur and rendang", "burst", "#1fa56b", "#ffe768"),
  d("kemiri", "Kemiri", "Candlenut", "biji", "Mengentalkan gulai dan opor", "Thickens gulai and opor", "rows", "#7fa6ff", "#fff3cf"),
  d("lada-putih", "Lada putih", "White pepper", "biji", "Sop, soto, dan tumisan", "Soups, soto and stir-fries", "giant", "#e4371f", "#ffd34d"),
  d("adas-manis", "Adas manis", "Fennel seed", "biji", "Wangi khas gulai dan kari", "The sweet note in gulai and curry", "band", "#bba8ff", "#17100e"),
  d("kelabat", "Kelabat", "Fenugreek", "biji", "Kari dan gulai ala Melayu", "Malay-style curry and gulai", "giant", "#cfe0ff", "#2b3fd6"),
];
export const dryById = (id: string) => DRY.find((x) => x.id === id);
