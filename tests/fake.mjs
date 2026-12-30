// Shopee dan Supabase tiruan untuk pengujian. Tidak menyentuh layanan asli.
import { createHmac } from "node:crypto";

export const KEYS = { partnerId: 1234, partnerKey: "kunci-tiruan", shopId: 5678 };
const DAY = 86400, SKU = "asam_kandis";

/** @returns {any} */
export function fakeWorld(now = Math.floor(Date.now() / 1000)) {
  const tables = { shopee_token: [], shopee_state: [], shopee_order: [], shopee_product: [], shopee_return: [] }, keyOf = { shopee_token: "shop_id", shopee_state: "shop_id", shopee_order: "order_sn", shopee_product: "item_id", shopee_return: "return_sn" };
  const log = [], world = { tables, log, access: "A1", refresh: "R1", n: 1, fail: "", deny: "", pageOne: false, returns: [] };
  const item = (qty) => [{ item_id: 11, item_name: "Asam Kandis 250 g", model_quantity_purchased: qty, model_discounted_price: 20000, model_original_price: 25000 }];
  world.orders = Array.from({ length: 120 }, (_, i) => ({ order_sn: `SN${i}`, create_time: now - i * 3 * DAY - 3600, update_time: now - i * 3 * DAY - 1800, order_status: i === 0 ? "READY_TO_SHIP" : i === 1 ? "CANCELLED" : i === 2 ? "SHIPPED" : "COMPLETED", buyer_user_id: 900 + (i % 40), buyer_username: "nama_rahasia", item_list: item(1 + (i % 3)), payment_method: "ShopeePay", shipping_carrier: "SPX Standard", ship_by_date: now + DAY, cancel_reason: i === 1 ? "Ingin mengubah pesanan" : "" }));

  function shopee(url, body) {
    const q = url.searchParams, path = url.pathname, shop = !/auth/.test(path), base = `${KEYS.partnerId}${path}${q.get("timestamp")}${shop ? q.get("access_token") + KEYS.shopId : ""}`;
    log.push(path);
    if (q.get("sign") !== createHmac("sha256", KEYS.partnerKey).update(base).digest("hex")) return { error: "error_sign", message: "Wrong sign." };
    const issue = () => { world.n++; world.access = `A${world.n}`; world.refresh = `R${world.n}`; return { access_token: world.access, refresh_token: world.refresh, expire_in: 14400, error: "", message: "" }; };
    if (path.endsWith("/auth/token/get")) return body.code === "kode-sah" ? issue() : { error: "error_auth", message: "Invalid code" };
    if (path.endsWith("/auth/access_token/get")) return body.refresh_token === world.refresh ? issue() : { error: "error_auth", message: "Invalid refresh_token" };
    if (q.get("access_token") !== world.access) return { error: "invalid_acceess_token", message: "Invalid access_token" };
    if (world.deny && path.includes(world.deny)) return { error: "error_auth", message: "No permission to current api." };
    if (path.endsWith("get_return_list") && world.pageOne && q.get("page_no") === "0") return { error: "error_param", message: "page_no" };
    if (world.fail && path.includes(world.fail)) return { error: "error_param", message: "gagal tiruan" };
    const ok = (response) => ({ error: "", message: "", response });
    if (path.endsWith("get_order_list")) {
      const from = +q.get("time_from"), to = +q.get("time_to"), field = q.get("time_range_field"); if (to - from > 15 * DAY) return { error: "error_param", message: "Lebih dari 15 hari" };
      const hit = world.orders.filter((o) => o[field] >= from && o[field] <= to), at = +(q.get("cursor") || 0), size = Math.min(3, +q.get("page_size"));
      return ok({ order_list: hit.slice(at, at + size).map((o) => ({ order_sn: o.order_sn })), more: at + size < hit.length, next_cursor: String(at + size) });
    }
    if (path.endsWith("get_order_detail")) { const s = q.get("order_sn_list").split(","); return s.length > 50 ? { error: "error_param" } : ok({ order_list: world.orders.filter((o) => s.includes(o.order_sn)) }); }
    if (path.endsWith("get_escrow_detail_batch")) return ok(body.order_sn_list.map((order_sn) => { const o = world.orders.find((x) => x.order_sn === order_sn), v = o.item_list[0].model_quantity_purchased * 20000; return { escrow_detail: { order_sn, order_income: { escrow_amount: v - 1000 - 500 - 250 - 100, commission_fee: 1000, service_fee: 500, seller_transaction_fee: 250 } } }; }));
    if (path.endsWith("get_item_list")) return ok({ item: [{ item_id: 11 }, { item_id: 12 }], has_next_page: false });
    if (path.endsWith("get_item_base_info")) return ok({ item_list: [{ item_id: 11, item_name: "Asam Kandis 250 g", item_sku: SKU, has_model: false, price_info: [{ current_price: 20000 }], stock_info_v2: { summary_info: { total_available_stock: 3 } } }, { item_id: 12, item_name: "Bumbu varian", has_model: true }] });
    if (path.endsWith("get_item_extra_info")) return ok({ item_list: [{ item_id: 11, sale: 240, views: 5000, likes: 30, rating_star: 4.9, comment_count: 80 }] });
    if (path.endsWith("get_model_list")) return ok({ model: [{ model_status: "MODEL_UNAVAILABLE", price_info: [{ current_price: 5000 }], stock_info_v2: { summary_info: { total_available_stock: 99 } } }, { price_info: [{ current_price: 9000 }], stock_info_v2: { summary_info: { total_available_stock: 0 } } }, { price_info: [{ current_price: 15000 }], stock_info_v2: { summary_info: { total_available_stock: 4 } } }, { price_info: [{ current_price: 12000 }], stock_info_v2: { summary_info: { total_available_stock: 6 } } }] });
    if (path.endsWith("get_return_list")) { const t = now - 2 * DAY; return ok({ more: false, return: [{ return_sn: "RT1", order_sn: "SN3", create_time: t, refund_amount: 20000, status: "REQUESTED", reason: "DAMAGED" }, ...world.returns].filter((x) => x.create_time >= +q.get("create_time_from") && x.create_time <= +q.get("create_time_to") && +q.get("page_no") === (world.pageOne ? 1 : 0)) }); }
    if (path.endsWith("get_shop_info")) return { shop_name: "Duta Tiruan", error: "", message: "" };
    if (path.endsWith("get_shop_performance")) return ok({ overall_performance: { rating: 3 }, metric_list: [{ metric_id: 1, metric_name: "late_shipment_rate", current_period: 1.5, unit: 2, target: { value: 10, comparator: "<" } }, { metric_id: -1, metric_name: "Grup", current_period: 0 }] });
    return { error: "error_not_found", message: path };
  }

  const test = (row, [k, v]) => {
    if (k === "or") return v.slice(1, -1).split(",").some((p) => { const i = p.indexOf("."); return test(row, [p.slice(0, i), p.slice(i + 1)]); });
    const i = v.indexOf("."), op = v.slice(0, i), x = v.slice(i + 1), a = row[k] ?? null;
    if (op === "eq") return String(a) === x; if (op === "lt") return a !== null && String(a) < x; if (op === "is") return a === null; throw new Error(`operator ${op}`);
  };
  function supabase(url, method, body) {
    const name = url.pathname.split("/").pop(), rows = tables[name], id = keyOf[name], q = [...url.searchParams], where = q.filter(([k]) => !["select", "order", "limit", "offset", "on_conflict"].includes(k)), hit = rows.filter((r) => where.every((w) => test(r, w)));
    if (method === "POST") { for (const r of body) { const i = rows.findIndex((x) => String(x[id]) === String(r[id])); if (i < 0) rows.push({ ...r }); else rows[i] = { ...rows[i], ...r }; } return []; }
    if (method === "PATCH") { hit.forEach((r) => Object.assign(r, body)); return hit; }
    if (method === "DELETE") { tables[name] = rows.filter((r) => !hit.includes(r)); return []; }
    const order = (url.searchParams.get("order") ?? "").split(",").filter(Boolean); hit.sort((a, b) => { for (const o of order) { const [k, dir] = o.split("."), d = String(a[k]) < String(b[k]) ? -1 : String(a[k]) > String(b[k]) ? 1 : 0; if (d) return dir === "desc" ? -d : d; } return 0; });
    const at = +(url.searchParams.get("offset") ?? 0); return hit.slice(at, at + +(url.searchParams.get("limit") ?? 1000));
  }
  world.handle = (href, method = "GET", text = "") => { const url = new URL(href), body = text ? JSON.parse(text) : undefined; return url.pathname.startsWith("/rest/v1/") ? supabase(url, method, body) : shopee(url, body); };
  return world;
}
