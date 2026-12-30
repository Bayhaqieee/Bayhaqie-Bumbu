import { expect, test } from "@playwright/test";
const U = "http://localhost:3102";

test("pintu data pemilik tertutup tanpa login", async ({ request, page }) => {
  expect((await request.post(U + "/api/shopee/sync")).status()).toBe(401); expect((await request.get(U + "/api/shopee/sync")).status()).toBe(401); expect((await request.get(U + "/api/shopee/sync", { headers: { authorization: "Bearer salah" } })).status()).toBe(401);
  expect((await request.get(U + "/api/keep-alive")).status()).toBe(401); const awake = await request.get(U + "/api/keep-alive", { headers: { authorization: "Bearer rahasia-cron" } }); expect(awake.status()).toBe(200); expect(await awake.json()).toEqual({ ok: true, read: 5 });
  const r = await request.get(U + "/api/shopee/callback/abc?code=kode-sah&shop_id=5678", { maxRedirects: 0 }); expect(r.headers().location).toContain("shopee=gagal");
  await page.goto(U + "/dasbor"); await expect(page.getByLabel("Kata sandi")).toBeVisible(); expect(await page.content()).not.toMatch(/CONTOH\d|SN\d/);
});
test("masuk, sambungkan Shopee, ambil data, lalu keluar", async ({ page }) => {
  await page.goto(U + "/dasbor"); await page.getByLabel("Kata sandi").fill("salah-sama-sekali"); await page.getByRole("button", { name: "Masuk" }).click(); await expect(page.getByText("Kata sandi salah.")).toBeVisible();
  await page.getByLabel("Kata sandi").fill("sandi-uji-panjang"); await page.getByRole("button", { name: "Masuk" }).click(); await expect(page.locator(".sample")).toContainText("belum tersambung");
  await page.getByRole("link", { name: "Sambungkan Shopee" }).click(); await expect(page.locator(".toast")).toContainText("Shopee tersambung"); expect(page.url()).toContain("/dasbor?shopee=tersambung");
  await page.getByRole("button", { name: "Perbarui data" }).click(); await expect(page.locator(".toast")).toContainText("Data sudah yang terbaru", { timeout: 40_000 });
  await expect(page.locator(".sample")).toContainText("Duta Tiruan"); await expect(page.locator(".sample")).not.toContainText("contoh");
  await page.getByRole("button", { name: "Tahunan" }).click(); await expect(page.locator(".money")).toContainText("Diterima dari Shopee"); await expect(page.locator(".money")).toContainText("Biaya komisi"); await expect(page.locator("#to-h + .scroll")).toContainText("Asam Kandis 250 g");
  await expect(page.locator(".todo")).toContainText("1 pesanan perlu dikirim"); await expect(page.locator(".todo")).toContainText("1 pengembalian belum selesai"); await expect(page.locator(".dash")).toContainText("Terlambat kirim"); await page.getByText("Lihat daftar kirim").click(); await expect(page.locator(".send")).toContainText("1 × Asam Kandis 250 g"); expect(await page.content()).not.toContain("nama_rahasia");
  const cron = await page.request.get(U + "/api/shopee/sync", { headers: { authorization: "Bearer rahasia-cron" } }); expect(await cron.json()).toMatchObject({ done: true });
  await expect.poll(async () => { await page.goto(U + "/produk/asam_kandis"); return page.locator(".live").count(); }).toBe(1); await expect(page.locator(".live")).toContainText("Rp20.000");
  // izin dicabut di Shopee: data lama tetap ada dan bisa disambungkan lagi
  await page.request.get("http://localhost:3199/uji/cabut"); await page.goto(U + "/dasbor"); await page.getByRole("button", { name: "Perbarui data" }).click(); await expect(page.locator(".sample")).toContainText("Izin Shopee sudah habis"); await expect(page.locator(".stat").first()).toBeVisible();
  await page.getByRole("link", { name: "Sambungkan Shopee" }).click(); await expect(page.locator(".toast")).toContainText("Shopee tersambung");
  await page.goto(U + "/dasbor"); await page.getByRole("button", { name: "Keluar" }).click(); await expect(page.getByLabel("Kata sandi")).toBeVisible();
});
