import "server-only";

const get = (name: string) => process.env[name]?.trim() || "";

/** Menerima angkanya saja, atau bagian tautan produk yang ikut tersalin: -i.TOKO.BARANG */
export const shopIdOf = (v: string) => Number(v.match(/^(\d+)$/)?.[1] ?? v.match(/i\.(\d+)\.\d+/)?.[1] ?? 0);
/** Mode uji memakai toko uji Shopee, jadi nomor toko aslinya tidak perlu ditimpa. */
const mode = () => get("SHOPEE_ENV").toLowerCase() || "live", modeOk = () => ["live", "sandbox"].includes(mode()); // salah ketik tidak boleh diam-diam berarti toko asli
export const sandboxOn = () => mode() === "sandbox";
const shopVar = () => (sandboxOn() ? "SHOPEE_TEST_SHOP_ID" : "SHOPEE_SHOP_ID");
/** Nama pengaturan yang belum terisi dengan benar. Hanya namanya; nilainya tidak pernah ditampilkan. */
export const missingEnv = () => [
  !modeOk() && "SHOPEE_ENV",
  !(Number(get("SHOPEE_PARTNER_ID")) > 0) && "SHOPEE_PARTNER_ID", !get("SHOPEE_PARTNER_KEY") && "SHOPEE_PARTNER_KEY", !shopIdOf(get(shopVar())) && shopVar(),
  !get("SUPABASE_URL") && "SUPABASE_URL", !(get("SUPABASE_SECRET_KEY") || get("SUPABASE_SERVICE_ROLE_KEY")) && "SUPABASE_SECRET_KEY",
].filter((x): x is string => !!x);

export const shopeeEnv = () => {
  const partnerId = Number(get("SHOPEE_PARTNER_ID")), partnerKey = get("SHOPEE_PARTNER_KEY"), shopId = shopIdOf(get(shopVar()));
  if (!partnerId || !partnerKey || !shopId || !modeOk()) return null;
  return {
    partnerId, partnerKey, shopId,
    host: get("SHOPEE_HOST") || (sandboxOn() ? "https://openplatform.sandbox.test-stable.shopee.sg" : "https://partner.shopeemobile.com"), // SHOPEE_HOST hanya untuk pengujian
    syncFrom: /^\d{4}-\d{2}-\d{2}$/.test(get("SHOPEE_SYNC_FROM")) ? get("SHOPEE_SYNC_FROM") : `${new Date().getUTCFullYear() - 1}-01-01`,
  };
};
export type ShopeeEnv = NonNullable<ReturnType<typeof shopeeEnv>>;

export const dbEnv = () => {
  const url = get("SUPABASE_URL").replace(/\/+$/, ""), key = get("SUPABASE_SECRET_KEY") || get("SUPABASE_SERVICE_ROLE_KEY"); // nama baru, lalu nama lama
  return url && key ? { url, key } : null;
};

/** Boleh sampai tiga kata sandi. Kata sandi pendek dan rahasia sesi pendek dianggap belum diatur, supaya dasbor tidak terbuka karena salah isi. */
export const ownerEnv = () => {
  const all = ["", "_1", "_2", "_3"].map((n) => get(`DASHBOARD_PASSWORD${n}`)), passwords = all.filter((p) => p.length >= 12), secret = get("SESSION_SECRET");
  return passwords.length && secret.length >= 32 ? { passwords, secret } : null;
};

export const siteUrl = () => get("SITE_URL").replace(/\/+$/, "") || "http://localhost:3000";
export const cronSecret = () => get("CRON_SECRET");
export const rajaOngkirEnv = () => { const key = get("RAJAONGKIR_API_KEY"); return key ? { key, origin: Number(get("RAJAONGKIR_ORIGIN_ID")) || 0 } : null; };
