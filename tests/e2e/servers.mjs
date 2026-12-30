import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { fakeWorld, KEYS } from "../fake.mjs";

const world = fakeWorld();
createServer((q, s) => { let b = ""; q.on("data", (d) => (b += d)); q.on("end", () => {
  const u = new URL(q.url, "http://localhost:3199");
  if (u.pathname === "/api/v2/shop/auth_partner") { s.writeHead(302, { location: `${u.searchParams.get("redirect")}?code=kode-sah&shop_id=${KEYS.shopId}` }); return s.end(); }
  if (u.pathname === "/uji/cabut") { world.access = "dicabut"; world.refresh = "dicabut"; return s.end("ok"); }
  s.writeHead(200, { "content-type": "application/json" }); s.end(JSON.stringify(world.handle(u.href, q.method, b)));
}); }).listen(3199);
const blank = Object.fromEntries(["SHOPEE_PARTNER_ID", "SHOPEE_PARTNER_KEY", "SHOPEE_SHOP_ID", "SHOPEE_TEST_SHOP_ID", "SHOPEE_ENV", "SHOPEE_HOST", "SUPABASE_URL", "SUPABASE_SECRET_KEY", "SUPABASE_SERVICE_ROLE_KEY", "DASHBOARD_PASSWORD", "DASHBOARD_PASSWORD_1", "DASHBOARD_PASSWORD_2", "DASHBOARD_PASSWORD_3", "SESSION_SECRET", "CRON_SECRET", "RAJAONGKIR_API_KEY", "RAJAONGKIR_ORIGIN_ID"].map((k) => [k, ""]));
const full = { SITE_URL: "http://localhost:3102", SHOPEE_PARTNER_ID: String(KEYS.partnerId), SHOPEE_PARTNER_KEY: KEYS.partnerKey, SHOPEE_SHOP_ID: String(KEYS.shopId), SHOPEE_HOST: "http://localhost:3199", SUPABASE_URL: "http://localhost:3199", SUPABASE_SECRET_KEY: "x", DASHBOARD_PASSWORD_2: "sandi-uji-panjang", SESSION_SECRET: "r".repeat(40), CRON_SECRET: "rahasia-cron" };
const run = (port, env) => spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { stdio: "inherit", env: { ...process.env, ...blank, ...env } });
const kids = [run(3101, {}), run(3102, full)];
const stop = () => { kids.forEach((k) => k.kill()); process.exit(); }; process.on("SIGTERM", stop); process.on("SIGINT", stop);
