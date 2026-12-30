import "server-only";
import { db } from "./db";
import { dbEnv, sandboxOn, shopeeEnv } from "./env";
import { shopCall } from "./shopee";
import type { DashData, Health, Item, Income } from "@/lib/dash";
import { jakartaDay } from "@/lib/dash";

export const shopeeReady = () => { const env = shopeeEnv(); return env && dbEnv() ? { env, db, call: shopCall(env, db) } : null; };

interface OrderRow { order_sn: string; created_at: string; status: string; buyer: string | null; items: Item[]; payment: string | null; carrier: string | null; ship_by: string | null; cancel_by: string | null; cancel_reason: string | null; income: Income | null }
/** Data dasbor dari basis data. null berarti toko belum pernah disambungkan. */
export async function loadDash(): Promise<DashData | null> {
  const s = shopeeReady(); if (!s) return null;
  const where = `shop_id=eq.${s.env.shopId}`;
  const [token, state] = await Promise.all([db.some<object>("shopee_token", `select=shop_id&${where}`), db.some<{ synced_at: string | null; shop_name: string | null; health: Health | null }>("shopee_state", `select=synced_at,shop_name,health&${where}`)]);
  if (!token.length) return null;
  const [orders, products, returns] = await Promise.all([
    db.all<OrderRow>("shopee_order", `select=order_sn,created_at,status,buyer,items,payment,carrier,ship_by,cancel_by,cancel_reason,income&${where}&order=created_at,order_sn`),
    db.all<{ item_id: number; name: string; price: number; stock: number; sold: number; views: number; likes: number; rating: number; reviews: number }>("shopee_product", `select=item_id,name,price,stock,sold,views,likes,rating,reviews&${where}&order=item_id`),
    db.all<{ return_sn: string; order_sn: string | null; created_at: string; amount: number; status: string; reason: string | null }>("shopee_return", `select=return_sn,order_sn,created_at,amount,status,reason&${where}&order=created_at,return_sn`),
  ]);
  return {
    sample: false, shop: state[0]?.shop_name ?? "", syncedAt: state[0]?.synced_at ?? null, health: state[0]?.health ?? null,
    orders: orders.map((o) => ({ sn: o.order_sn, date: jakartaDay(o.created_at), status: o.status, buyer: o.buyer ?? "", items: o.items, pay: o.payment ?? "", carrier: o.carrier ?? "", shipBy: o.ship_by ? jakartaDay(o.ship_by) : "", cancelBy: o.cancel_by ?? "", reason: o.cancel_reason ?? "", income: o.income })),
    products: products.map((p) => ({ id: p.item_id, name: p.name, price: +p.price, stock: p.stock, sold: p.sold, views: p.views, likes: p.likes, rating: +p.rating, reviews: p.reviews })),
    returns: returns.map((r) => ({ sn: r.return_sn, order: r.order_sn ?? "", date: jakartaDay(r.created_at), amount: +r.amount, status: r.status, reason: r.reason ?? "" })),
  };
}

export interface Live { price: number; stock: number; url: string }
/** Harga dan stok Shopee untuk halaman produk, dicocokkan lewat SKU induk supaya tidak pernah salah barang. */
export async function liveProduct(id: string): Promise<Live | null> {
  const s = shopeeReady(); if (!s || sandboxOn()) return null; // harga toko uji tidak boleh tampil ke pembeli
  try {
    const [p] = await db.some<{ item_id: number; price: number; stock: number }>("shopee_product", `select=item_id,price,stock&shop_id=eq.${s.env.shopId}&sku=eq.${encodeURIComponent(id)}&limit=1`, 3600);
    return p ? { price: +p.price, stock: p.stock, url: `https://shopee.co.id/product/${s.env.shopId}/${p.item_id}` } : null;
  } catch { return null; }
}
