import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/lib/server/db";
import { accessToken, authUrl, connectShop, needsOwner, shopCall, ShopeeError } from "@/lib/server/shopee";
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
  it("melepas kunci token bila pembaruannya ditolak, dan mengulang penyimpanan yang gagal", async () => {
    await connectShop(env(), db, "kode-sah"); const t = world.tables.shopee_token[0], good = world.refresh; t.expires_at = new Date(0).toISOString(); world.refresh = "dicabut";
    for (let i = 0; i < 2; i++) expect(needsOwner(await accessToken(env(), db).catch((e) => e))).toBe(true);
    world.refresh = good; let bad = 1; const flaky = { ...db, upsert: async (...a: Parameters<typeof db.upsert>) => { if (bad-- > 0) throw new Error("tersendat"); return db.upsert(...a); } };
    expect(await accessToken(env(), flaky)).toBe(world.access); expect(world.tables.shopee_token[0].refresh_token).toBe(world.refresh);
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
    expect(t.shopee_return).toHaveLength(1); expect(t.shopee_state[0]).toMatchObject({ shop_name: "Duta Tiruan", health: { rating: 3, metrics: [{ name: "late_shipment_rate" }] } });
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
  it("izin yang kurang untuk satu API tidak dianggap izin toko habis", async () => {
    await run(); const renewals = () => world.log.filter((x: string) => x.endsWith("access_token/get")).length, before = renewals();
    world.deny = "get_escrow_detail_batch"; world.tables.shopee_order.forEach((o: { income: unknown; income_checked_at: unknown }) => { o.income = null; o.income_checked_at = null; });
    expect((await run()).done).toBe(true); expect(renewals()).toBe(before);
    world.deny = "get_item_list"; const e = await run().catch((x) => x); expect(needsOwner(e)).toBe(false); expect(needsOwner(new ShopeeError("shop_access_expired", ""))).toBe(true); expect(needsOwner(new ShopeeError("error_auth", "Invalid refresh_token"))).toBe(true);
  });
  it.each(["get_return_list", "get_item_extra_info"])("tetap mengambil pesanan dan stok tanpa izin %s", async (api) => {
    world.deny = api; expect((await run()).done).toBe(true); expect(world.tables.shopee_order).toHaveLength(120); expect(world.tables.shopee_product).toHaveLength(2);
  });
  it("membaca pengembalian bila halaman pertamanya 1", async () => { world.pageOne = true; await run(); expect(world.tables.shopee_return).toHaveLength(1); });
  it("mengejar pengembalian setelah sinkronisasi lama berhenti", async () => {
    await run(); world.returns = [{ return_sn: "RT9", order_sn: "SN40", create_time: NOW - 100 * 86400, refund_amount: 1, status: "REFUND_PAID", reason: "" }]; Object.assign(world.tables.shopee_state[0], { update_to: NOW - 130 * 86400 });
    await run(); expect(world.tables.shopee_return.map((x: { return_sn: string }) => x.return_sn)).toContain("RT9");
  });
  it("menerima nomor toko dari potongan tautan produk", () => {
    expect(shopIdOf("123456789")).toBe(123456789); expect(shopIdOf("-i.123456789.98765432101")).toBe(123456789); expect(shopIdOf("duta_5910")).toBe(0);
    process.env.SHOPEE_ENV = "sandbox"; expect(missingEnv()).toEqual(["SHOPEE_TEST_SHOP_ID"]); process.env.SHOPEE_TEST_SHOP_ID = "42"; expect(shopeeEnv()).toMatchObject({ shopId: 42, host: expect.stringContaining("sandbox") }); delete process.env.SHOPEE_ENV; expect(shopeeEnv()).toMatchObject({ shopId: KEYS.shopId });
    process.env.SHOPEE_ENV = "Sandbox"; expect(shopeeEnv()).toMatchObject({ shopId: 42 }); process.env.SHOPEE_ENV = "test"; expect(missingEnv()).toEqual(["SHOPEE_ENV"]); expect(shopeeEnv()).toBeNull(); delete process.env.SHOPEE_ENV;
    process.env.SHOPEE_PARTNER_KEY = ""; expect(missingEnv()).toEqual(["SHOPEE_PARTNER_KEY"]);
  });
  it("membatasi percobaan berulang", () => { const n = Array.from({ length: 7 }, () => allow("uji", 5, 1000, 0)); expect(n.filter(Boolean)).toHaveLength(5); expect(allow("uji", 5, 1000, 2000)).toBe(true); });
  it("tetap selesai walau kesehatan toko tidak tersedia", async () => { world.fail = "get_shop_performance"; expect((await run()).done).toBe(true); });
});
