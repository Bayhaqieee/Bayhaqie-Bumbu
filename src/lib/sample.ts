import { add, gap, type DashData, type Income, type Order, type Product, type Return } from "./dash";

/* Data contoh yang tampil sebelum Shopee tersambung. Dibuat acak dengan benih tetap; bukan angka usaha yang sebenarnya. */
const GOODS: [name: string, price: number, stock: number, weight: number][] = [
  ["Asam Kandis", 18000, 64, 9], ["Asam Jawa Cap Kunci", 22000, 410, 14], ["Asam Madura Cap Nanas", 24000, 96, 5], ["Bumbu Rendang Aroma Spesial", 32000, 48, 10], ["Bumbu Gulai Aroma Spesial", 32000, 205, 8],
  ["Bumbu Kambing Cap Udang", 98000, 9, 4], ["Bumbu Rendang Tjik Oneh", 15000, 240, 7], ["Bumbu Gule Tjik Oneh", 15000, 22, 6], ["Bumbu Masak Cap Rumah Minang", 12000, 330, 6], ["Rempah Salero Padang", 10000, 150, 5],
];
const PEAK = ["2024-04-10", "2025-03-31", "2025-06-06", "2026-03-20", "2026-05-27", "2027-03-10", "2027-05-16"];
export function sampleData(today: string): DashData {
  let s = 20260; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const total = GOODS.reduce((a, g) => a + g[3], 0), pick = () => { let r = rnd() * total; return Math.max(0, GOODS.findIndex((g) => (r -= g[3]) <= 0)); };
  const start = `${+today.slice(0, 4) - 1}-01-01`, days = gap(start, today), orders: Order[] = [], returns: Return[] = [], sold = GOODS.map(() => 0); let fresh = 300;
  for (let i = 0; i <= days; i++) {
    const date = add(start, i), age = days - i, near = Math.max(0, ...PEAK.map((p) => { const k = gap(date, p); return k >= 0 && k < 18 ? 1 - k / 26 : 0; }));
    const n = Math.round((1 + (i / 365) * 0.2) * (1 + near * 0.9) * (3 + rnd() * 5));
    for (let k = 0; k < n; k++) {
      const c = rnd(), items = Array.from({ length: rnd() < 0.2 ? 2 : 1 }, () => { const g = pick(), qty = 1 + Math.floor(rnd() * rnd() * 5); return { id: g + 1, name: GOODS[g][0], qty, price: GOODS[g][1] }; });
      const status = c < 0.05 ? "CANCELLED" : age === 0 ? (c < 0.15 ? "UNPAID" : "READY_TO_SHIP") : age < 2 ? (c < 0.5 ? "PROCESSED" : "SHIPPED") : age < 6 ? "SHIPPED" : "COMPLETED", v = items.reduce((a, x) => a + x.qty * x.price, 0);
      const cut = (x: number) => Math.round(v * x), voucher = rnd() < 0.25 ? cut(0.05) : 0, commission = cut(0.065), service = cut(0.04), affiliate = rnd() < 0.1 ? cut(0.05) : 0, transaction = 1250;
      const income: Income | null = status === "COMPLETED" ? { voucher, commission, service, affiliate, transaction, received: v - voucher - commission - service - affiliate - transaction } : null;
      if (status !== "CANCELLED") items.forEach((x) => (sold[x.id - 1] += x.qty));
      const sn = `CONTOH${i}-${k}`, p = rnd(), w = rnd();
      orders.push({ sn, date, status, buyer: rnd() < 0.62 ? `b${++fresh}` : `b${Math.floor(Math.pow(rnd(), 1.7) * 300)}`, items, income, pay: p < 0.45 ? "COD (Bayar di Tempat)" : p < 0.8 ? "ShopeePay" : "Transfer Bank", carrier: w < 0.5 ? "SPX Standard" : w < 0.8 ? "J&T Express" : "JNE Reguler", shipBy: status === "READY_TO_SHIP" || status === "PROCESSED" ? add(date, 2) : "", cancelBy: status === "CANCELLED" ? "buyer" : "", reason: status === "CANCELLED" ? (rnd() < 0.6 ? "Ingin mengubah pesanan" : "Ongkir terlalu mahal") : "" });
      if (status === "COMPLETED" && rnd() < 0.008 || (age === 7 && k === 0)) returns.push({ sn: `R${sn}`, order: sn, date, amount: v, status: age < 14 ? "REQUESTED" : "REFUND_PAID", reason: "Kemasan rusak" });
    }
  }
  const products = GOODS.map(([name, price, stock], i): Product => ({ id: i + 1, name, price, stock, sold: sold[i], views: 900 + Math.round(rnd() * 5000), likes: 20 + Math.round(rnd() * 200), rating: 4.6 + Math.round(rnd() * 4) / 10, reviews: Math.round(sold[i] * 0.3) }));
  return { sample: true, shop: "Toko contoh", syncedAt: null, orders, products, returns, health: { rating: 3, metrics: [{ name: "Late Shipment Rate", value: 1.2, unit: 2, target: 10, sign: "<" }, { name: "Non-Fulfilment Rate", value: 4.8, unit: 2, target: 10, sign: "<" }, { name: "Response Rate", value: 82, unit: 2, target: 70, sign: ">=" }, { name: "Preparation Time", value: 0.8, unit: 4, target: 2, sign: "<" }] } };
}
