import type { Bi } from "./i18n";
/*
 * Perkiraan ongkir dari Jakarta. Semua angka berasal dari halaman pihak ketiga yang dibaca 29 Des 2026,
 * bukan tarif resmi. Ganti isi berkas ini (atau sambungkan API RajaOngkir) tanpa mengubah tampilan.
 */
type Range = [number, number];
export const USD = 16500; // kurs yang dipakai sumber tarif EMS (Juni 2025)
export const CHECKED = { id: "29 Desember 2026", en: "29 December 2026" };
export const SOURCES = [
  { name: "JNE per kota, 2026 (agenwebsite.com)", url: "https://www.agenwebsite.com/cek-ongkir-jne-2026/" },
  { name: "J&T Cargo per pulau (trackerpaket.com)", url: "https://trackerpaket.com/tarif-jnt-cargo" },
  { name: "MUAT Cargo ke Indonesia Timur, 2026 (muat.com)", url: "https://muat.com/ekspedisi-jakarta-indonesia-timur/" },
  { name: "Pos EMS per negara, Juni 2025 (harga.web.id)", url: "https://harga.web.id/biaya-kirim-paket-ke-luar-negeri-murah-dengan-ems-pos-indonesia.info" },
  { name: "Pos EMS 0,5 sampai 2 kg (trackerpaket.com)", url: "https://www.trackerpaket.com/pos-indonesia-internasional" },
];

export interface Domestic { id: string; name: Bi; reg?: Range; cargo?: Range; min?: number; local?: boolean }
export const DOMESTIC: Domestic[] = [
  { id: "jabodetabek", name: { id: "Jabodetabek", en: "Greater Jakarta" }, local: true },
  { id: "bandung", name: { id: "Bandung", en: "Bandung" }, reg: [7000, 9000], cargo: [3500, 7000] },
  { id: "jateng", name: { id: "Semarang dan Yogyakarta", en: "Semarang and Yogyakarta" }, reg: [10000, 14000], cargo: [3500, 7000] },
  { id: "surabaya", name: { id: "Surabaya", en: "Surabaya" }, reg: [12000, 15000], cargo: [3500, 7000] },
  { id: "jawa", name: { id: "Kota lain di Jawa", en: "Elsewhere in Java" }, reg: [7000, 15000], cargo: [3500, 7000] },
  { id: "bali", name: { id: "Bali", en: "Bali" }, reg: [16000, 20000] },
  { id: "palembang", name: { id: "Palembang", en: "Palembang" }, reg: [17000, 22000], cargo: [4500, 9000] },
  { id: "medan", name: { id: "Medan", en: "Medan" }, reg: [20000, 26000], cargo: [4500, 9000] },
  { id: "sumatera", name: { id: "Padang dan kota lain di Sumatra", en: "Padang and elsewhere in Sumatra" }, reg: [17000, 26000], cargo: [4500, 9000] },
  { id: "kalimantan", name: { id: "Kalimantan", en: "Kalimantan" }, reg: [24000, 30000], cargo: [5500, 11000] },
  { id: "sulawesi", name: { id: "Sulawesi", en: "Sulawesi" }, reg: [22000, 28000], cargo: [7000, 14000] },
  { id: "ntt", name: { id: "NTT", en: "East Nusa Tenggara" }, cargo: [7000, 14000] },
  { id: "ntb", name: { id: "NTB", en: "West Nusa Tenggara" }, cargo: [5200, 5200], min: 50 },
  { id: "maluku", name: { id: "Maluku", en: "Maluku" }, cargo: [7900, 7900], min: 100 },
  { id: "papua", name: { id: "Papua", en: "Papua" }, cargo: [12800, 15300], min: 100 },
];

/** first: harga 1 kg dari satu atau dua sumber. next: tambahan per kg bila sumbernya ada. */
export interface Country { id: string; name: Bi; first: Range; next?: number; proxy?: boolean; rule?: Bi }
const u = (n: number) => n * USD;
export const COUNTRIES: Country[] = [
  { id: "MY", name: { id: "Malaysia", en: "Malaysia" }, first: [240000, u(19.5)], next: 130000, rule: { id: "Belanja daring sampai RM500 dikenai pajak penjualan 10%.", en: "Online purchases up to RM500 carry a 10% sales tax." } },
  { id: "SG", name: { id: "Singapura", en: "Singapore" }, first: [270000, u(17)], next: 150000, rule: { id: "Makanan olahan untuk dipakai sendiri umumnya boleh sampai 5 kg.", en: "Processed food for your own use is generally fine up to 5 kg." } },
  { id: "BN", name: { id: "Brunei Darussalam", en: "Brunei" }, first: [u(19.5), u(19.5)] },
  { id: "TH", name: { id: "Thailand", en: "Thailand" }, first: [u(19), u(19)] },
  { id: "PH", name: { id: "Filipina", en: "Philippines" }, first: [u(22), u(22)] },
  { id: "VN", name: { id: "Vietnam", en: "Vietnam" }, first: [u(28.5), u(28.5)] },
  { id: "HK", name: { id: "Hong Kong", en: "Hong Kong" }, first: [u(27), u(27)] },
  { id: "TW", name: { id: "Taiwan", en: "Taiwan" }, first: [u(30), u(30)] },
  { id: "CN", name: { id: "Tiongkok", en: "China" }, first: [u(25), u(25)] },
  { id: "JP", name: { id: "Jepang", en: "Japan" }, first: [u(25.5), 450000], next: 300000, rule: { id: "Asam jawa kering memerlukan sertifikat fitosanitari. Rempah lain tetap diperiksa.", en: "Dried tamarind needs a phytosanitary certificate. Other spices are still inspected." } },
  { id: "KR", name: { id: "Korea Selatan", en: "South Korea" }, first: [u(25), 450000], next: 300000 },
  { id: "AU", name: { id: "Australia", en: "Australia" }, first: [420000, u(37.5)], next: 280000, rule: { id: "Ketumbar, jintan, adas, dan cabai kering dibatasi ketat dan bisa dimusnahkan di perbatasan. Racikan bumbu kami mengandung sebagian bahan itu, jadi tanya dulu.", en: "Coriander, cumin, fennel and dried chilli are tightly restricted and can be destroyed at the border. Our blends contain some of these, so ask first." } },
  { id: "NZ", name: { id: "Selandia Baru", en: "New Zealand" }, first: [u(24.5), u(24.5)] },
  { id: "SA", name: { id: "Arab Saudi", en: "Saudi Arabia" }, first: [u(28.5), 475000], next: 325000, rule: { id: "Makanan yang dibeli daring bisa diperiksa SFDA saat tiba.", en: "Food bought online may be inspected by the SFDA on arrival." } },
  { id: "AE", name: { id: "Uni Emirat Arab", en: "United Arab Emirates" }, first: [u(31.5), u(31.5)] },
  { id: "NL", name: { id: "Belanda", en: "Netherlands" }, first: [u(40), u(44.5)], proxy: true, rule: { id: "Sejak Juli 2026, kiriman sampai €150 dikenai bea €3 per jenis barang, di luar PPN.", en: "Since July 2026, orders up to €150 pay €3 duty per item type, plus VAT." } },
  { id: "BE", name: { id: "Belgia", en: "Belgium" }, first: [u(40), u(40)], rule: { id: "Sejak Juli 2026, kiriman sampai €150 dikenai bea €3 per jenis barang, di luar PPN.", en: "Since July 2026, orders up to €150 pay €3 duty per item type, plus VAT." } },
  { id: "DE", name: { id: "Jerman", en: "Germany" }, first: [u(44.5), u(44.5)], rule: { id: "Sejak Juli 2026, kiriman sampai €150 dikenai bea €3 per jenis barang, di luar PPN.", en: "Since July 2026, orders up to €150 pay €3 duty per item type, plus VAT." } },
  { id: "FR", name: { id: "Prancis", en: "France" }, first: [u(42.5), u(42.5)], rule: { id: "Sejak Juli 2026, kiriman sampai €150 dikenai bea €3 per jenis barang, di luar PPN.", en: "Since July 2026, orders up to €150 pay €3 duty per item type, plus VAT." } },
  { id: "GB", name: { id: "Inggris", en: "United Kingdom" }, first: [u(43.5), u(43.5)], rule: { id: "Sampai £135 tidak kena bea masuk, tetapi PPN bisa tetap berlaku.", en: "No customs duty up to £135, though VAT can still apply." } },
  { id: "US", name: { id: "Amerika Serikat", en: "United States" }, first: [510000, u(45)], next: 360000, rule: { id: "Makanan yang dikirim toko perlu pemberitahuan ke FDA sebelum tiba, dan bebas bea untuk paket kecil sudah tidak berlaku. Untuk dijual lagi, importir juga punya kewajiban FSVP.", en: "Food shipped by a shop needs FDA prior notice, and the duty-free allowance for small parcels no longer applies. For resale, the importer also has FSVP duties." } },
  { id: "CA", name: { id: "Kanada", en: "Canada" }, first: [u(44.5), u(44.5)] },
];

export const PARCEL_MAX = 30;
export interface Quote { id: "reg" | "cargo" | "ems"; name: Bi; cost: Range; kg: number; note: Bi }
export interface Result { kg: number; volumetric: number; quotes: Quote[]; ask?: Bi }
const up = (n: number) => Math.ceil(n / 1000) * 1000;

export function estimate(o: { scope: "id" | "world"; dest: string; kg: number; cm?: [number, number, number] }): Result {
  const volumetric = o.cm && o.cm.every((x) => x > 0) ? (o.cm[0] * o.cm[1] * o.cm[2]) / 5000 : 0;
  const kg = Math.max(1, Math.ceil(Math.max(o.kg, volumetric) - 1e-9));
  if (o.kg <= 0) return { kg: 0, volumetric: 0, quotes: [], ask: { id: "Isi jumlah dan berat produk dulu, lalu perkiraan ongkirnya muncul di sini.", en: "Enter a quantity and weight, and the shipping estimate appears here." } };
  const base = { kg, volumetric };
  if (o.scope === "id") {
    const d = DOMESTIC.find((x) => x.id === o.dest);
    if (!d) return { ...base, quotes: [] };
    if (d.local) return { ...base, quotes: [], ask: { id: "Pengiriman Jabodetabek diatur langsung oleh admin, tanpa perlu hitungan ini.", en: "Deliveries in Greater Jakarta are arranged directly with us, no estimate needed." } };
    const quotes: Quote[] = [];
    if (d.reg) quotes.push({ id: "reg", name: { id: "Paket reguler", en: "Regular parcel" }, kg, cost: [d.reg[0] * kg, d.reg[1] * kg], note: { id: "Lebih cocok untuk kiriman kecil.", en: "Suits small parcels." } });
    if (d.cargo) { const c = Math.max(d.min ?? 10, kg); quotes.push({ id: "cargo", name: { id: "Kargo darat dan laut", en: "Land and sea cargo" }, kg: c, cost: [d.cargo[0] * c, d.cargo[1] * c], note: c > kg ? { id: `Ditagih sebagai ${c} kg, batas minimal kargo ke sana.`, en: `Billed as ${c} kg, the cargo minimum for this route.` } : { id: "Lebih hemat untuk kiriman berat.", en: "Better value for heavy loads." } }); }
    quotes.sort((a, b) => a.cost[0] + a.cost[1] - b.cost[0] - b.cost[1]);
    return { ...base, quotes, ask: quotes.length ? undefined : { id: "Kami belum punya angka yang bisa dipercaya untuk wilayah ini. Kirim rinciannya, admin akan mengecek ke ekspedisi.", en: "We don’t have a figure we trust for this area yet. Send the details and we’ll check with the courier." } };
  }
  const c = COUNTRIES.find((x) => x.id === o.dest);
  if (!c) return { ...base, quotes: [], ask: { id: "Negara Anda belum ada di daftar. Kirim rinciannya dan admin akan mengecek.", en: "Your country isn’t listed yet. Send the details and we’ll check for you." } };
  if (kg > PARCEL_MAX) return { ...base, quotes: [], ask: { id: `Di atas ${PARCEL_MAX} kg, kiriman lebih masuk akal lewat forwarder udara atau laut. Biayanya perlu penawaran khusus.`, en: `Above ${PARCEL_MAX} kg, air or sea freight through a forwarder makes more sense and needs its own quote.` } };
  const lo = Math.min(...c.first), hi = Math.max(...c.first);
  // Tanpa data per kg tambahan, pakai rasio terendah dan tertinggi dari negara yang datanya ada (0,54 dan 0,71)
  const cost: Range = c.next ? [lo + c.next * (kg - 1), hi + c.next * (kg - 1)] : [lo * (1 + 0.54 * (kg - 1)), hi * (1 + 0.71 * (kg - 1))];
  return { ...base, quotes: [{ id: "ems", name: { id: "Pos EMS udara", en: "EMS air post" }, kg, cost: [up(cost[0]), up(cost[1])], note: c.proxy ? { id: "Belum ada data langsung; memakai tarif Belgia dan Jerman.", en: "No direct data yet; based on Belgium and Germany." } : { id: "Belum termasuk pajak dan bea masuk di negara tujuan.", en: "Excludes tax and duty in the destination country." } }] };
}
export const rp = (n: number) => "Rp" + Math.round(n).toLocaleString("id-ID");
export const usd = (n: number) => "US$" + Math.round(n / USD).toLocaleString("en-US");
