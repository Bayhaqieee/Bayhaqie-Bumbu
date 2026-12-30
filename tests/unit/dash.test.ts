import { describe, expect, it, vi } from "vitest";
import { jakartaDay, metricName, metricOk, ranges, repeatBuyers, stockLeft, sum, topProducts, type Order, type Product } from "@/lib/dash";
import { sampleData } from "@/lib/sample";
import { ownerEnv } from "@/lib/server/env";
import { checkToken, makeToken } from "@/lib/server/session";
import { estimate } from "@/lib/shipping";
import { products } from "@/lib/data";

const order = (sn: string, date: string, status: string, qty: number, more: Partial<Order> = {}): Order => ({ sn, date, status, buyer: "a", items: [{ id: 1, name: "Asam", qty, price: 10000 }], pay: "", carrier: "", shipBy: "", cancelBy: "", reason: "", income: null, ...more });
const R = { from: "2026-12-01", to: "2026-12-31" };

describe("hitungan dasbor", () => {
  it("tidak menghitung pesanan batal dan belum dibayar", () => {
    const s = sum([order("1", "2026-12-01", "COMPLETED", 2), order("2", "2026-12-02", "CANCELLED", 5), order("3", "2026-12-03", "UNPAID", 5), order("4", "2026-11-30", "COMPLETED", 9)], R);
    expect(s).toMatchObject({ rev: 20000, orders: 1, units: 2, made: 3, cancelled: 1 });
  });
  it("potongan dan uang diterima selalu pas", () => {
    const m = sum([order("1", "2026-12-01", "COMPLETED", 2, { income: { received: 16000, commission: 1300, service: 800, transaction: 1250, affiliate: 0, voucher: 500 } }), order("2", "2026-12-02", "SHIPPED", 1)], R).money;
    expect(m.base - m.voucher - m.commission - m.service - m.transaction - m.affiliate + m.other).toBe(m.received); expect(m).toMatchObject({ other: -150, waiting: 10000, waitingN: 1 });
  });
  it("membandingkan rentang yang setara", () => {
    expect(ranges("bulan", "2026-12-30", "2026-12-30")).toMatchObject({ now: { to: "2026-12-30" }, base: { to: "2026-12-29" }, was: { from: "2026-11-01", to: "2026-11-29" } });
    expect(ranges("bulan", "2026-11-05", "2026-12-30")).toMatchObject({ base: { to: "2026-11-30" }, was: { from: "2026-10-01", to: "2026-10-31" } }); expect(ranges("bulan", "2026-12-01", "2026-12-01").was).toBeNull();
    expect(ranges("bulan", "2026-03-31", "2026-03-31").was).toEqual({ from: "2026-02-01", to: "2026-02-28" });
    expect(ranges("tahun", "2026-06-10", "2026-06-10").was).toEqual({ from: "2025-01-01", to: "2025-06-09" }); expect(ranges("tahun", "2025-06-10", "2026-06-10").was).toEqual({ from: "2024-01-01", to: "2024-12-31" });
    expect(ranges("hari", "2026-12-29", "2026-12-30").was?.from).toBe("2026-12-22"); expect(ranges("hari", "2026-12-30", "2026-12-30").was).toBeNull();
  });
  it("memakai tanggal Jakarta", () => { expect(jakartaDay("2026-12-31T17:30:00Z")).toBe("2027-01-01"); expect(jakartaDay("2026-12-31T16:30:00Z")).toBe("2026-12-31"); });
  it("memperkirakan stok, pembeli berulang, dan produk terlaris", () => {
    const o = [order("1", "2026-12-10", "COMPLETED", 30), order("2", "2026-12-11", "COMPLETED", 1, { buyer: "b" }), order("0", "2026-10-01", "COMPLETED", 1)], p = (id: number, stock: number) => ({ id, stock }) as Product;
    expect(stockLeft([p(1, 31), p(2, 5), p(3, 0)], o, "2026-12-30").map((x) => [x.id, x.days])).toEqual([[3, 0], [1, 30], [2, Infinity]]);
    const young = [order("9", "2026-12-26", "COMPLETED", 10)]; expect(stockLeft([p(1, 20)], young, "2026-12-30")[0]).toMatchObject({ days: 10, need: 40 }); expect(stockLeft([p(1, 1)], o, "2026-12-30")[0].days).toBe(1);
    expect(repeatBuyers(o, o.slice(0, 2), "2026-12-01")).toEqual({ count: 2, back: 1 }); expect(topProducts(o)[0]).toMatchObject({ qty: 32, rev: 320000 });
  });
  it("menilai target kesehatan toko", () => { expect(metricOk({ name: "", value: 5, unit: 2, target: 10, sign: "<" })).toBe(true); expect(metricOk({ name: "", value: 60, unit: 2, target: 70, sign: ">=" })).toBe(false); expect(metricOk({ name: "", value: 1, unit: 1 })).toBeNull(); });
  it("menerjemahkan nama kesehatan toko dari Shopee", () => { expect(metricName("late_shipment_rate")).toBe("Terlambat kirim"); expect(metricName("Non-Fulfilment Rate")).toBe("Pesanan tidak terpenuhi"); expect(metricName("ukuran_baru")).toBe("ukuran baru"); });
  it("data contoh stabil", () => { const a = sampleData("2026-12-30"); expect(a).toEqual(sampleData("2026-12-30")); expect(a.sample).toBe(true); expect(a.orders.length).toBeGreaterThan(1000); });
});

describe("sesi pemilik", () => {
  it("menerima beberapa kata sandi, mengabaikan yang terlalu pendek", () => {
    vi.stubEnv("SESSION_SECRET", "s".repeat(32)); vi.stubEnv("DASHBOARD_PASSWORD", ""); vi.stubEnv("DASHBOARD_PASSWORD_1", "sebelas-huf"); vi.stubEnv("DASHBOARD_PASSWORD_2", ""); vi.stubEnv("DASHBOARD_PASSWORD_3", "");
    expect(ownerEnv()).toBeNull(); vi.stubEnv("DASHBOARD_PASSWORD_2", "kata-sandi-dua"); vi.stubEnv("DASHBOARD_PASSWORD_3", "kata-sandi-tiga");
    expect(ownerEnv()?.passwords).toEqual(["kata-sandi-dua", "kata-sandi-tiga"]); vi.unstubAllEnvs();
  });
  const env = { passwords: ["kata-sandi-panjang", "kata-sandi-kedua"], secret: "s".repeat(32) };
  it("menerima token sah dan menolak yang diubah, kedaluwarsa, atau memakai sandi lama", () => {
    const t = makeToken(env, 2000);
    expect(checkToken(env, t, 1000)).toBe(true); expect(checkToken(env, t, 3000)).toBe(false); expect(checkToken(env, t.replace("2000", "9000"), 1000)).toBe(false); expect(checkToken({ ...env, passwords: ["kata-sandi-panjang", "sandi-yang-baru"] }, t, 1000)).toBe(false); expect(checkToken(env, "", 0)).toBe(false);
  });
});

describe("ongkir dan produk", () => {
  it("memberi perkiraan sesuai berat", () => {
    expect(estimate({ scope: "id", dest: "surabaya", kg: 1.2 }).quotes.find((q) => q.id === "reg")?.cost).toEqual([24000, 30000]);
    expect(estimate({ scope: "world", dest: "MY", kg: 31 }).quotes).toHaveLength(0); expect(estimate({ scope: "id", dest: "surabaya", kg: 0 }).quotes).toHaveLength(0);
  });
  it("id produk unik karena dipakai sebagai SKU Shopee", () => expect(new Set(products.map((p) => p.id)).size).toBe(products.length));
});
