import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/lib/server/db";
import { accessToken, authUrl, connectShop, shopCall } from "@/lib/server/shopee";
import { sync } from "@/lib/server/sync";
import { missingEnv, shopeeEnv, shopIdOf } from "@/lib/server/env";
import { allow } from "@/lib/server/limit";
import { fakeWorld, KEYS } from "../fake.mjs";

const NOW = Math.floor(Date.now() / 1000);
let world: ReturnType<typeof fakeWorld>;
beforeEach(() => {
  Object.assign(process.env, { SHOPEE_PARTNER_ID: String(KEYS.partnerId), SHOPEE_PARTNER_KEY: KEYS.partnerKey, SHOPEE_SHOP_ID: String(KEYS.shopId), SHOPEE_SYNC_FROM: new Date((NOW - 400 * 86400) * 1000).toISOString().slice(0, 10), SUPABASE_URL: "http://db.tiruan", SUPABASE_SERVICE_ROLE_KEY: "x" });
  world = fakeWorld(NOW);
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => new Response(JSON.stringify(world.handle(url, init?.method, init?.body as string)), { status: 200 }));
});
const env = () => shopeeEnv()!;

describe("izin Shopee", () => {
  it("membuat tautan izin yang bertanda tangan", () => {
    const u = new URL(authUrl(env(), "https://contoh.id/balik", 100));
    expect(u.pathname).toBe("/api/v2/shop/auth_partner"); expect(u.searchParams.get("sign")).toMatch(/^[0-9a-f]{64}$/); expect(u.searchParams.get("redirect")).toBe("https://contoh.id/balik");
  });
  it("menukar kode menjadi token dan menolak kode palsu", async () => {
    await expect(connectShop(env(), db, "salah")).rejects.toThrow("Invalid code");
    await connectShop(env(), db, "kode-sah"); expect(world.tables.shopee_token[0]).toMatchObject({ shop_id: KEYS.shopId, access_token: world.access });
  });
  it("hanya sekali memperbarui token walau diminta bersamaan", async () => {
    await connectShop(env(), db, "kode-sah"); Object.assign(world.tables.shopee_token[0], { expires_at: new Date(0).toISOString() });
    const got = await Promise.all([1, 2, 3].map(() => accessToken(env(), db)));
    expect(new Set(got).size).toBe(1); expect(world.log.filter((x: string) => x.endsWith("access_token/get")).length).toBe(1);
  });
  it("memperbarui token yang ditolak lalu mengulang panggilan", async () => {
    await connectShop(env(), db, "kode-sah"); world.access = "dicabut";
    expect(await shopCall(env(), db)("shop/get_shop_info")).toMatchObject({ shop_name: "Duta Tiruan" });
  });
});

describe("sinkronisasi", () => {
  const run = (ms?: number) => sync(env(), db, shopCall(env(), db), ms);
  beforeEach(() => connectShop(env(), db, "kode-sah"));
  it("mengambil seluruh riwayat, pencairan, produk, pengembalian, dan kesehatan toko", async () => {
    expect((await run()).done).toBe(true); const t = world.tables;
    expect(t.shopee_order).toHaveLength(120); expect(t.shopee_order.filter((o: { income: unknown }) => o.income)).toHaveLength(117);
    expect(t.shopee_product.find((p: { item_id: number }) => p.item_id === 12)).toMatchObject({ price: 12000, stock: 10 });
    expect(t.shopee_return).toHaveLength(1); expect(t.shopee_state[0]).toMatchObject({ shop_name: "Duta Tiruan", health: { rating: 3, metrics: [{ name: "Late Shipment Rate" }] } });
  });
  it("tidak menyimpan identitas pembeli", async () => {
    await run(); const text = JSON.stringify(world.tables.shopee_order);
    expect(text).not.toContain("nama_rahasia"); expect(text).not.toMatch(/"buyer":"9\d\d"/); expect(world.tables.shopee_order[0].buyer).toMatch(/^[0-9a-f]{16}$/);
  });
  it("melanjutkan dari posisi terakhir kalau waktunya habis", async () => {
    expect((await run(0)).done).toBe(false); world.fail = "get_order_detail"; await expect(run()).rejects.toThrow("gagal tiruan");
    world.fail = ""; expect((await run()).done).toBe(true); expect(world.tables.shopee_order).toHaveLength(120);
  });
  it("mengambil perubahan status dan menghitung ulang pencairannya", async () => {
    await run(); const o = world.orders[2]; o.order_status = "COMPLETED"; o.update_time = NOW + 60;
    await sync(env(), db, shopCall(env(), db), 40_000, NOW + 120);
    expect(world.tables.shopee_order.find((x: { order_sn: string }) => x.order_sn === "SN2")).toMatchObject({ status: "COMPLETED", income: { commission: 1000 } });
  });
  it("tetap memperbarui stok walau rincian pencairan ditolak", async () => {
    world.fail = "get_escrow_detail_batch"; expect((await run()).done).toBe(true); expect(world.tables.shopee_product).toHaveLength(2);
  });
  it("memperbarui pengembalian lama yang baru selesai", async () => {
    const old = { return_sn: "RT0", order_sn: "SN9", create_time: NOW - 40 * 86400, refund_amount: 5000, status: "JUDGING", reason: "" }; world.returns = [old];
    await run(); old.status = "REFUND_PAID"; await sync(env(), db, shopCall(env(), db), 40_000, NOW + 60);
    expect(world.tables.shopee_return.find((x: { return_sn: string }) => x.return_sn === "RT0")).toMatchObject({ status: "REFUND_PAID" });
  });
  it("menerima nomor toko dari potongan tautan produk", () => {
    expect(shopIdOf("123456789")).toBe(123456789); expect(shopIdOf("-i.123456789.98765432101")).toBe(123456789); expect(shopIdOf("duta_5910")).toBe(0);
    process.env.SHOPEE_PARTNER_KEY = ""; expect(missingEnv()).toEqual(["SHOPEE_PARTNER_KEY"]);
  });
  it("membatasi percobaan berulang", () => { const n = Array.from({ length: 7 }, () => allow("uji", 5, 1000, 0)); expect(n.filter(Boolean)).toHaveLength(5); expect(allow("uji", 5, 1000, 2000)).toBe(true); });
  it("tetap selesai walau kesehatan toko tidak tersedia", async () => { world.fail = "get_shop_performance"; expect((await run()).done).toBe(true); });
});
