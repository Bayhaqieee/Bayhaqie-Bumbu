import "server-only";
import { createHmac } from "node:crypto";
import type { ShopeeEnv } from "./env";
import type { Db } from "./db";
import { needsOwner, noAccess, ShopeeError, type Call } from "./shopee";
import type { Health, Income } from "@/lib/dash";

/*
 * Mengambil data toko sedikit demi sedikit. Setiap langkah menyimpan posisinya, jadi kalau waktunya habis
 * panggilan berikutnya melanjutkan, bukan mengulang.
 */
const DAY = 86400, WINDOW = 15 * DAY - 1, OVERLAP = 600;
const iso = (s?: number) => (s ? new Date(s * 1000).toISOString() : null);
const chunk = <T,>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

interface RawItem { item_id: number; item_name?: string; model_name?: string; model_quantity_purchased?: number; model_discounted_price?: number; model_original_price?: number }
export interface RawOrder { order_sn: string; create_time: number; order_status: string; buyer_user_id?: number; item_list?: RawItem[]; payment_method?: string; shipping_carrier?: string; ship_by_date?: number; cancel_by?: string; cancel_reason?: string; buyer_cancel_reason?: string }
export const orderRow = (env: Pick<ShopeeEnv, "shopId" | "partnerKey">, o: RawOrder) => ({
  order_sn: o.order_sn, shop_id: env.shopId, created_at: iso(o.create_time), status: o.order_status,
  buyer: o.buyer_user_id ? createHmac("sha256", env.partnerKey).update(`pembeli:${o.buyer_user_id}`).digest("hex").slice(0, 16) : null,
  items: (o.item_list ?? []).map((i) => ({ id: i.item_id, name: i.item_name ?? "Tanpa nama", model: i.model_name || undefined, qty: i.model_quantity_purchased ?? 0, price: i.model_discounted_price || i.model_original_price || 0 })),
  payment: o.payment_method || null, carrier: o.shipping_carrier || null, ship_by: iso(o.ship_by_date), cancel_by: o.cancel_by || null, cancel_reason: o.cancel_reason || o.buyer_cancel_reason || null,
  income: null, income_checked_at: null,
});

type RawIncome = Record<string, number | undefined>;
/** Hanya angka yang dipakai dasbor. Sisanya dihitung sebagai "penyesuaian lain" di sana. */
export const incomeOf = (r: RawIncome): Income => ({
  received: r.escrow_amount ?? 0, commission: r.commission_fee ?? 0, service: (r.service_fee ?? 0) + (r.campaign_fee ?? 0), transaction: (r.seller_transaction_fee ?? 0) + (r.seller_order_processing_fee ?? 0),
  affiliate: r.order_ams_commission_fee ?? 0, voucher: (r.voucher_from_seller ?? 0) + (r.seller_coin_cash_back ?? 0),
});

async function orders(env: ShopeeEnv, db: Db, call: Call, field: "create_time" | "update_time", from: number, to: number) {
  const sns: string[] = []; let cursor = "";
  do {
    const r = await call<{ more?: boolean; next_cursor?: string; order_list?: { order_sn: string }[] }>("order/get_order_list", { time_range_field: field, time_from: from, time_to: to, page_size: 100, cursor });
    sns.push(...(r.order_list ?? []).map((o) => o.order_sn)); cursor = r.more ? r.next_cursor ?? "" : "";
  } while (cursor);
  for (const part of chunk([...new Set(sns)], 50)) {
    const r = await call<{ order_list?: RawOrder[] }>("order/get_order_detail", { order_sn_list: part.join(","), response_optional_fields: "buyer_user_id,item_list,payment_method,shipping_carrier,cancel_by,cancel_reason,buyer_cancel_reason" });
    await db.upsert("shopee_order", (r.order_list ?? []).map((o) => orderRow(env, o)), "order_sn");
  }
}

/** Rincian pencairan hanya diminta untuk pesanan yang sudah selesai. Kalau ditolak, dicoba lagi besok supaya stok dan harga tetap diperbarui. */
async function incomes(env: ShopeeEnv, db: Db, call: Call) {
  const old = new Date(Date.now() - DAY * 1000).toISOString();
  const rows = await db.some<{ order_sn: string }>("shopee_order", `select=order_sn&shop_id=eq.${env.shopId}&status=eq.COMPLETED&income=is.null&or=(income_checked_at.is.null,income_checked_at.lt.${old})&order=created_at.desc&limit=20`);
  if (!rows.length) return false;
  let ok = true;
  const list = await call<{ escrow_detail?: { order_sn?: string; order_income?: RawIncome } }[]>("payment/get_escrow_detail_batch", {}, { order_sn_list: rows.map((r) => r.order_sn) }).catch((e) => { if (needsOwner(e)) throw e; console.error(e); ok = false; return []; });
  const got = new Map((Array.isArray(list) ? list : []).map((x) => [x.escrow_detail?.order_sn, x.escrow_detail?.order_income]));
  await Promise.all(rows.map(({ order_sn }) => { const i = got.get(order_sn); return db.patch("shopee_order", `order_sn=eq.${encodeURIComponent(order_sn)}`, { income: i ? incomeOf(i) : null, income_checked_at: new Date().toISOString() }); }));
  return ok;
}

type Stock = { model_status?: string; stock_info_v2?: { summary_info?: { total_available_stock?: number } }; price_info?: { current_price?: number }[] };
const stockOf = (x: Stock) => x.stock_info_v2?.summary_info?.total_available_stock ?? 0;
async function products(env: ShopeeEnv, db: Db, call: Call) {
  const ids: number[] = [], start = new Date().toISOString();
  for (let offset = 0, more = true; more;) {
    const r = await call<{ item?: { item_id: number }[]; has_next_page?: boolean; next_offset?: number }>("product/get_item_list", { offset, page_size: 100, item_status: "NORMAL" });
    ids.push(...(r.item ?? []).map((i) => i.item_id)); more = !!r.has_next_page && (r.next_offset ?? 0) > offset; offset = r.next_offset ?? 0;
  }
  for (const part of chunk(ids, 50)) {
    const list = part.join(",");
    const [base, extra] = await Promise.all([
      call<{ item_list?: (Stock & { item_id: number; item_name?: string; item_sku?: string; has_model?: boolean })[] }>("product/get_item_base_info", { item_id_list: list }),
      call<{ item_list?: { item_id: number; sale?: number; views?: number; likes?: number; rating_star?: number; comment_count?: number }[] }>("product/get_item_extra_info", { item_id_list: list }).catch((e) => { if (!noAccess(e)) throw e; console.error(e); return { item_list: [] }; }),
    ]);
    const models = new Map<number, Stock[]>();
    for (const five of chunk((base.item_list ?? []).filter((i) => i.has_model), 5)) await Promise.all(five.map(async (i) => { models.set(i.item_id, (await call<{ model?: Stock[] }>("product/get_model_list", { item_id: i.item_id })).model?.filter((m) => m.model_status !== "MODEL_UNAVAILABLE") ?? []); }));
    const more = new Map((extra.item_list ?? []).map((x) => [x.item_id, x])), rows = [];
    for (const i of base.item_list ?? []) {
      let price = i.price_info?.[0]?.current_price ?? 0, stock = stockOf(i);
      if (i.has_model) {
        // harga termurah dari varian yang masih ada; kalau semuanya habis, dari semua varian
        const m = models.get(i.item_id) ?? [], priced = (a: Stock[]) => a.map((x) => x.price_info?.[0]?.current_price ?? 0).filter(Boolean), have = priced(m.filter((x) => stockOf(x) > 0)), ps = have.length ? have : priced(m);
        price = ps.length ? Math.min(...ps) : price; stock = m.reduce((a, x) => a + stockOf(x), 0);
      }
      const e = more.get(i.item_id);
      rows.push({ item_id: i.item_id, shop_id: env.shopId, name: i.item_name ?? "Tanpa nama", sku: i.item_sku || null, price, stock, sold: e?.sale ?? 0, views: e?.views ?? 0, likes: e?.likes ?? 0, rating: e?.rating_star ?? 0, reviews: e?.comment_count ?? 0, updated_at: new Date().toISOString() });
    }
    await db.upsert("shopee_product", rows, "item_id");
  }
  // produk yang sudah tidak dijual tidak ikut tersisa di daftar stok
  await db.remove("shopee_product", `shop_id=eq.${env.shopId}&updated_at=lt.${start}`);
}

async function returns(env: ShopeeEnv, db: Db, call: Call, from: number, to: number) {
  // dokumentasi Shopee tidak jelas apakah halaman pertama 0 atau 1, jadi keduanya dicoba; data ganda tertimpa sendiri
  for (let page = 0; page < 50; page++) {
    const r = await call<{ more?: boolean; return?: { return_sn: string; order_sn?: string; create_time: number; refund_amount?: number; status?: string; reason?: string }[] }>("returns/get_return_list", { page_no: page, page_size: 50, create_time_from: from, create_time_to: to }).catch((e) => { if (noAccess(e)) { console.error(e); return "denied" as const; } if (page || !(e instanceof ShopeeError) || !/param/.test(e.code)) throw e; return null; });
    if (r === "denied") return; // tanpa izin data pengembalian, pesanan dan stok tetap diambil
    if (!r) continue;
    await db.upsert("shopee_return", (r.return ?? []).map((x) => ({ return_sn: x.return_sn, shop_id: env.shopId, order_sn: x.order_sn ?? null, created_at: iso(x.create_time), amount: x.refund_amount ?? 0, status: x.status ?? "", reason: x.reason ?? null })), "return_sn");
    if (!r.more && (page || r.return?.length)) return;
  }
}

interface RawHealth { overall_performance?: { rating?: number }; metric_list?: { metric_id?: number; metric_name?: string; current_period?: number | null; unit?: number; target?: { value?: number; comparator?: string } }[] }
export const healthOf = (r: RawHealth): Health => ({
  rating: r.overall_performance?.rating ?? 0,
  metrics: (r.metric_list ?? []).filter((m) => (m.metric_id ?? 0) > 0 && typeof m.current_period === "number" && m.metric_name).map((m) => ({ name: m.metric_name!, value: m.current_period!, unit: m.unit ?? 1, target: m.target?.value, sign: m.target?.comparator })),
});

interface State { backfill_to: number; update_to: number; started_at: number }
/** Bekerja sampai batas waktu. done bernilai false bila masih ada riwayat yang perlu diambil. */
export async function sync(env: ShopeeEnv, db: Db, call: Call, limitMs = 40_000, now = Math.floor(Date.now() / 1000)): Promise<{ done: boolean; upTo: string }> {
  const end = Date.now() + limitMs, where = `shop_id=eq.${env.shopId}`, left = () => Date.now() < end;
  let s = (await db.some<State>("shopee_state", `select=started_at,backfill_to,update_to&${where}`))[0];
  if (!s) { s = { started_at: now, update_to: now, backfill_to: Date.parse(`${env.syncFrom}T00:00:00+07:00`) / 1000 }; await db.upsert("shopee_state", [{ shop_id: env.shopId, ...s }], "shop_id"); }
  const save = (x: object) => db.patch("shopee_state", where, x);
  while (s.backfill_to < s.started_at && left()) {
    const to = Math.min(s.backfill_to + WINDOW, s.started_at);
    await orders(env, db, call, "create_time", s.backfill_to, to); await returns(env, db, call, s.backfill_to, to);
    s.backfill_to = to; await save({ backfill_to: to });
  }
  if (s.backfill_to < s.started_at) return { done: false, upTo: iso(s.backfill_to)! };
  while (s.update_to < now && left()) {
    const from = s.update_to - OVERLAP, to = Math.min(from + WINDOW, now);
    await orders(env, db, call, "update_time", from, to);
    if (now - from > 60 * DAY) await returns(env, db, call, from, to); // sempat lama berhenti; 60 hari terakhir dibaca di langkah akhir
    s.update_to = to; await save({ update_to: to });
  }
  if (s.update_to < now) return { done: false, upTo: iso(s.update_to)! };
  while (left()) if (!(await incomes(env, db, call))) {
    // sisakan waktu untuk langkah terakhir; panggilan berikutnya langsung sampai ke sini
    if (end - Date.now() < Math.min(15_000, limitMs / 2)) break;
    // status pengembalian bisa berubah lama setelah dibuat, jadi 60 hari terakhir dibaca ulang
    for (let from = now - 60 * DAY; from < now; from += WINDOW) await returns(env, db, call, from, Math.min(from + WINDOW, now));
    await products(env, db, call);
    // nama toko dan kesehatan toko tidak boleh menggagalkan data penjualan
    const [shop, health] = await Promise.all([call<{ shop_name?: string }>("shop/get_shop_info").catch(() => null), call<RawHealth>("account_health/get_shop_performance").catch(() => null)]);
    await save({ synced_at: new Date().toISOString(), ...(shop?.shop_name && { shop_name: shop.shop_name }), ...(health && { health: healthOf(health) }) });
    return { done: true, upTo: iso(now)! };
  }
  return { done: false, upTo: iso(now)! };
}
