/*
 * Hitungan dasbor. Semua isinya berasal dari Shopee Open API: pesanan, pencairan, produk, pengembalian,
 * dan kesehatan toko. Tidak ada modal barang di Shopee, jadi dasbor tidak menampilkan laba.
 */
export interface Item { id: number; name: string; model?: string; qty: number; price: number }
/** Potongan bernilai positif; received adalah uang yang diteruskan Shopee. */
export interface Income { received: number; commission: number; service: number; transaction: number; affiliate: number; voucher: number }
export interface Order { sn: string; date: string; status: string; buyer: string; items: Item[]; pay: string; carrier: string; shipBy: string; cancelBy: string; reason: string; income: Income | null }
export interface Product { id: number; name: string; price: number; stock: number; sold: number; views: number; likes: number; rating: number; reviews: number }
export interface Return { sn: string; order: string; date: string; amount: number; status: string; reason: string }
export interface Metric { name: string; value: number; unit: number; target?: number; sign?: string }
export interface Health { rating: number; metrics: Metric[] }
export interface DashData { sample: boolean; shop: string; syncedAt: string | null; orders: Order[]; products: Product[]; returns: Return[]; health: Health | null }

/* tanggal sebagai teks YYYY-MM-DD, dihitung di UTC supaya tidak bergeser */
export const jakartaDay = (t: string | number | Date) => new Date(new Date(t).getTime() + 7 * 3600_000).toISOString().slice(0, 10);
export const add = (d: string, n: number) => { const t = new Date(d + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
export const addMonth = (d: string, n: number) => { const [y, m, day] = d.split("-").map(Number); const last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m - 1 + n, Math.min(day, last))).toISOString().slice(0, 10); };
export const gap = (a: string, b: string) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 864e5);
export const show = (d: string, o: Intl.DateTimeFormatOptions) => new Date(d + "T00:00:00Z").toLocaleDateString("id-ID", { ...o, timeZone: "UTC" });

export type Period = "hari" | "bulan" | "tahun";
export interface Range { from: string; to: string }
/** Rentang yang dipilih, lalu base dan was yang dibandingkan. Hari ini belum selesai, jadi perbandingannya berhenti di kemarin; null berarti belum ada yang bisa dibandingkan. */
export function ranges(p: Period, day: string, today: string): { now: Range; base: Range | null; was: Range | null; wasName: string } {
  const cut = (d: string) => (d > today ? today : d);
  if (p === "hari") { const now = { from: day, to: day }; return { now, base: day === today ? null : now, was: day === today ? null : { from: add(day, -7), to: add(day, -7) }, wasName: `${show(day, { weekday: "long" })} minggu sebelumnya` }; }
  const yesterday = add(today, -1);
  if (p === "bulan") {
    const from = day.slice(0, 8) + "01", end = add(addMonth(from, 1), -1), to = cut(end), wf = addMonth(from, -1), we = add(from, -1), full = to < today, bt = full ? to : yesterday;
    if (bt < from) return { now: { from, to }, base: null, was: null, wasName: "" };
    return { now: { from, to }, base: { from, to: bt }, was: { from: wf, to: full ? we : [add(wf, gap(from, bt)), we].sort()[0] }, wasName: full ? "bulan sebelumnya" : "tanggal yang sama bulan lalu" };
  }
  const y = day.slice(0, 4), from = `${y}-01-01`, to = cut(`${y}-12-31`), full = to < today, bt = full ? to : yesterday;
  if (bt < from) return { now: { from, to }, base: null, was: null, wasName: "" };
  return { now: { from, to }, base: { from, to: bt }, was: { from: `${+y - 1}-01-01`, to: addMonth(bt, -12) }, wasName: full ? "tahun sebelumnya" : "periode yang sama tahun lalu" };
}
const within = (d: string, r: Range) => d >= r.from && d <= r.to;

/** Belum dibayar dan batal tidak dihitung sebagai penjualan. */
export const counts = (o: Order) => o.status !== "UNPAID" && o.status !== "CANCELLED";
export const value = (o: Order) => o.items.reduce((a, i) => a + i.qty * i.price, 0);
export const GROUPS = [
  { name: "Belum dibayar", of: ["UNPAID"] }, { name: "Perlu dikirim", of: ["READY_TO_SHIP", "PROCESSED", "RETRY_SHIP", "INVOICE_PENDING", "PENDING"] }, { name: "Dalam pengiriman", of: ["SHIPPED", "TO_CONFIRM_RECEIVE"] },
  { name: "Selesai", of: ["COMPLETED"] }, { name: "Minta batal", of: ["IN_CANCEL"] }, { name: "Dikembalikan", of: ["TO_RETURN"] }, { name: "Batal", of: ["CANCELLED"] },
];
const groupOf = (s: string) => GROUPS.find((g) => g.of.includes(s))?.name ?? "Lainnya";
const tally = <T,>(a: T[], key: (x: T) => string) => { const m = new Map<string, number>(); for (const x of a) { const k = key(x); if (k) m.set(k, (m.get(k) ?? 0) + 1); } return [...m.entries()].sort((x, y) => y[1] - x[1]); };

export function sum(all: Order[], r: Range | null) {
  const made = r ? all.filter((o) => within(o.date, r)) : [], list = made.filter(counts), rev = list.reduce((a, o) => a + value(o), 0), units = list.reduce((a, o) => a + o.items.reduce((b, i) => b + i.qty, 0), 0);
  const settled = list.filter((o) => o.income), base = settled.reduce((a, o) => a + value(o), 0), of = (k: keyof Income) => settled.reduce((a, o) => a + o.income![k], 0);
  const cuts = { voucher: of("voucher"), commission: of("commission"), service: of("service"), transaction: of("transaction"), affiliate: of("affiliate") }, received = of("received");
  // sisanya antara lain selisih ongkir, pajak, dan pengembalian dana, supaya jumlahnya selalu pas
  const other = received - (base - Object.values(cuts).reduce((a, b) => a + b, 0));
  const dead = made.filter((o) => o.status === "CANCELLED");
  return { list, rev, units, orders: list.length, avg: list.length ? rev / list.length : 0, money: { settled: settled.length, base, ...cuts, other, received, waiting: rev - base, waitingN: list.length - settled.length },
    status: tally(made, (o) => groupOf(o.status)), pay: tally(list, (o) => o.pay), carrier: tally(list, (o) => o.carrier), made: made.length, cancelled: dead.length, why: tally(dead, (o) => o.reason) };
}
export function topProducts(list: Order[]) {
  const m = new Map<number, { id: number; name: string; qty: number; rev: number; models: Map<string, number> }>();
  for (const o of list) for (const i of o.items) { const t = m.get(i.id) ?? { id: i.id, name: i.name, qty: 0, rev: 0, models: new Map<string, number>() }; if (i.model) t.models.set(i.model, (t.models.get(i.model) ?? 0) + i.qty); t.qty += i.qty; t.rev += i.qty * i.price; m.set(i.id, t); }
  return [...m.values()].sort((a, b) => b.rev - a.rev);
}
/** Perkiraan hari sampai habis dan jumlah yang perlu ditambah untuk 30 hari, dari penjualan 30 hari terakhir. Toko baru memakai jumlah hari sejak pesanan pertamanya. */
export function stockLeft(products: Product[], orders: Order[], today: string) {
  const from = add(today, -29), first = orders.reduce((a, o) => (o.date < a ? o.date : a), today), span = Math.max(1, Math.min(30, gap(first, today) + 1)), used = new Map<number, number>();
  for (const o of orders) if (o.date >= from && counts(o)) for (const i of o.items) used.set(i.id, (used.get(i.id) ?? 0) + i.qty);
  return products.map((p) => { const n = used.get(p.id) ?? 0; return { ...p, need: Math.max(0, Math.ceil((n * 30) / span) - Math.max(0, p.stock)), days: p.stock <= 0 ? 0 : n ? Math.max(1, Math.floor((p.stock * span) / n)) : Infinity }; }).sort((a, b) => a.days - b.days || a.stock - b.stock);
}
export function repeatBuyers(all: Order[], list: Order[], from: string) {
  const n = tally(list, (o) => o.buyer), before = new Set(all.filter((o) => o.date < from && counts(o)).map((o) => o.buyer));
  return { count: n.length, back: n.filter(([b, k]) => k > 1 || before.has(b)).length };
}
export const OPEN_RETURN = ["REQUESTED", "ACCEPTED", "PROCESSING", "JUDGING", "SELLER_DISPUTE"];
/** Shopee mengirim nama ukuran seperti late_shipment_rate. Yang tidak dikenal ditampilkan apa adanya. */
const METRIC: Record<string, string> = {
  "late shipment rate": "Terlambat kirim", "non fulfillment rate": "Pesanan tidak terpenuhi", "non fulfilment rate": "Pesanan tidak terpenuhi", "cancellation rate": "Pembatalan oleh toko", "return refund rate": "Pengembalian barang atau dana",
  "response rate": "Chat yang dibalas", "chat response rate": "Chat yang dibalas", "response time": "Lama membalas chat", "preparation time": "Lama menyiapkan pesanan", "shop rating": "Nilai toko",
  "same day handover rate": "Diserahkan ke kurir di hari yang sama", "fast handover rate": "Serah kirim cepat", "on time pickup failure rate": "Gagal dijemput tepat waktu",
  "pre order listing rate": "Produk pre-order", "the amount of pre order listing": "Jumlah produk pre-order", "days of pre order listing violation": "Hari pelanggaran pre-order",
  "severe listing violations": "Pelanggaran produk berat", "spam listings": "Produk dianggap spam", "counterfeit ip infringement": "Pelanggaran merek atau barang palsu", "prohibited listings": "Produk terlarang", "other listing violations": "Pelanggaran produk lain",
};
export const metricName = (n: string) => { const k = n.trim().toLowerCase().replace(/[_\-/ ]+/g, " "); return METRIC[k] ?? n.replace(/_/g, " "); };
export const RATING = ["", "Buruk", "Perlu diperbaiki", "Baik", "Sangat baik"];
const UNIT = ["", "", "%", " detik", " hari", " jam"];
export const metric = (n: number, unit: number) => n.toLocaleString("id-ID", { maximumFractionDigits: 2 }) + (UNIT[unit] ?? "");
export const metricOk = (m: Metric) => { if (m.target === undefined || !m.sign) return null; const { value: v, target: t } = m; return m.sign === "<" ? v < t : m.sign === "<=" ? v <= t : m.sign === ">" ? v > t : m.sign === ">=" ? v >= t : v === t; };

export const rp = (n: number) => (n < 0 && Math.round(n) ? "-" : "") + "Rp" + Math.abs(Math.round(n)).toLocaleString("id-ID");
export const short = (n: number) => { const a = Math.abs(n), f = (x: number, u: string) => (n < 0 ? "-" : "") + "Rp" + x.toLocaleString("id-ID", { maximumFractionDigits: x < 10 ? 2 : x < 100 ? 1 : 0 }) + u; return a >= 1e9 ? f(a / 1e9, " M") : a >= 1e6 ? f(a / 1e6, " jt") : a >= 1e4 ? f(a / 1e3, " rb") : rp(n); };
