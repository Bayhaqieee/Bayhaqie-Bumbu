import { expect, test, type Page } from "@playwright/test";
const U = "http://localhost:3101";
const open = async (p: Page, path: string) => { await p.addInitScript(() => sessionStorage.setItem("bumbu-opened", "1")); await p.goto(U + path); await p.waitForSelector("#isi"); };
const text = async (p: Page, sel: string) => decodeURIComponent((await p.locator(sel).first().getAttribute("href")) ?? "");
const PAGES = ["/", "/produk", "/rempah", "/resep", "/ongkir", "/grosir", "/tentang", "/kontak", "/dasbor", "/produk/asam_kandis"];

for (const w of [1366, 375]) test(`semua halaman rapi di lebar ${w}`, async ({ page }) => {
  const errs: string[] = []; page.on("pageerror", (e) => errs.push(e.message)); await page.setViewportSize({ width: w, height: 768 });
  for (const path of PAGES) { await open(page, path); await expect(page.locator(path === "/dasbor" ? ".panel" : "h1").first()).toBeVisible(); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0); }
  expect(errs).toEqual([]);
});
test("pembuka bisa dilewati dan judul muncul", async ({ page }) => { await page.goto(U); await page.locator(".skip").click(); await expect(page.locator("h1")).toBeVisible(); });
test("18 poster rempah digambar dan bentuknya bergerak", async ({ page }) => {
  test.slow(); await page.setViewportSize({ width: 1280, height: 860 }); await open(page, "/rempah"); await expect(page.locator(".tile")).toHaveCount(18); expect(await page.locator(".pst img").count()).toBe(0);
  for (let k = 0; k < 18; k += 1) { const t = page.locator(".tile").nth(k), shape = () => t.locator(".p-main .art").innerHTML(); await t.scrollIntoViewIfNeeded(); await expect.poll(async () => (await shape()).length).toBeGreaterThan(500); if (k % 3 === 0) await page.waitForTimeout(1800); const a = await shape(); expect(a).not.toMatch(/NaN|undefined/); await expect.poll(async () => (await shape()) !== a).toBe(true); }
});
test("memilih rempah mengisi pesan harga dan pesan foto asli", async ({ page }) => {
  await open(page, "/rempah"); await page.locator(".tile").nth(3).click(); await page.locator(".pick-list input").fill("2.5");
  expect(await text(page, ".pick-list .wa")).toMatch(/wa\.me\/6285128015159[\s\S]*Kayu manis, 2,5 kg/); expect(await text(page, ".see a")).toContain("foto asli barang ini: Kayu manis");
});
test("formulir grosir muat satu layar dan membawa pilihan", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 }); await open(page, "/grosir"); expect((await page.locator(".ask-form .wa").boundingBox())!.y).toBeLessThan(700);
  await page.getByLabel("Asam Kandis").check(); await page.getByRole("button", { name: "Rempah kering" }).click(); await page.getByLabel("Kelabat").check(); expect(await text(page, ".ask-form .wa")).toContain("Asam Kandis, Kelabat");
});
test("tanya jawab halal dan nomor WhatsApp", async ({ page }) => { await open(page, "/kontak"); const t = await page.locator("#isi").evaluate((e) => e.textContent); expect(t).toContain("Ya, semua produk kami halal."); expect(t).not.toMatch(/MSG|glutamat/i); expect(t).toContain("+62 851-2801-5159"); });
test("ongkir memakai perkiraan bila tarif langsung tidak aktif", async ({ page }) => {
  await open(page, "/ongkir"); await expect(page.locator(".quote").first()).toContainText("Rp"); await page.getByRole("button", { name: "Luar negeri" }).click(); await page.locator(".two select").selectOption("AU"); await expect(page.locator(".rule")).toContainText("dibatasi ketat");
});
test("tarif kurir langsung menggantikan perkiraan", async ({ page }) => {
  await page.route("**/api/ongkir/tujuan*", (r) => r.fulfill({ json: { on: true, places: [{ id: 77, label: "COBLONG, BANDUNG, JAWA BARAT, 40132" }] } })); await page.route("**/api/ongkir/harga*", (r) => r.fulfill({ json: { rates: [{ name: "JNE", service: "REG", cost: 55000, etd: "2-3" }] } }));
  await open(page, "/ongkir"); await page.getByLabel("Kota dan kode pos").fill("coblong"); await page.locator(".spots button").click(); await expect(page.locator(".rates")).toContainText("Rp55.000"); expect(await text(page, ".slip .wa")).toMatch(/BANDUNG[\s\S]*JNE REG: Rp55\.000/);
});
test("tujuan yang salah tidak pernah memakai perkiraan daerah lain", async ({ page }) => {
  await page.route("**/api/ongkir/tujuan*", (r) => r.fulfill({ json: { on: true, places: [{ id: 5, label: "MEDAN KOTA, MEDAN, SUMATERA UTARA, 20211" }] } })); await page.route("**/api/ongkir/harga*", (r) => r.fulfill({ json: { rates: [], error: true } }));
  await open(page, "/ongkir"); await page.getByLabel("Kota dan kode pos").fill("medan"); await page.locator(".spots button").click(); await expect(page.locator(".slip .ask")).toContainText("belum bisa dicek"); await expect(page.locator(".quote")).toHaveCount(0);
  await page.getByRole("button", { name: "Luar negeri" }).click(); expect(await text(page, ".slip .wa")).toContain("Tujuan: Malaysia"); expect(await text(page, ".slip .wa")).not.toContain("MEDAN");
});
test("berat desimal kecil dan daftar rempah terbawa ke ongkir", async ({ page }) => {
  await open(page, "/rempah"); await page.locator(".tile").nth(3).click(); await page.locator(".pick-list input").fill(""); await page.locator(".pick-list input").pressSequentially("0,05"); await expect(page.locator(".pick-list input")).toHaveValue("0,05"); expect(await text(page, ".pick-list .wa")).toContain("0,05 kg");
  await page.getByRole("link", { name: "Cek ongkir daftar ini" }).click(); await expect(page.locator(".row select")).toHaveValue("kayu-manis"); await expect(page.getByLabel("Kg per pak")).toHaveValue("0.05");
});
test("menu ponsel tertutup saat kembali ke halaman sebelumnya", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 }); await open(page, "/kontak"); await page.getByRole("link", { name: "Cek ongkir dulu" }).click(); await page.waitForURL("**/ongkir"); await page.locator(".burger").click(); await expect(page.locator(".sheet")).toBeVisible();
  await page.goBack(); await expect(page.locator(".sheet")).toHaveCount(0); await page.goForward(); await page.waitForURL("**/ongkir"); await expect(page.locator(".page-ship")).toBeVisible(); await expect(page.locator(".sheet")).toHaveCount(0); expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe("");
});
test("pengunjung luar ditawari bahasa Inggris dan tautan lang=en langsung berbahasa Inggris", async ({ browser }) => {
  const c = await browser.newContext({ locale: "en-GB" }), p = await c.newPage(); await open(p, "/kontak"); await p.getByRole("button", { name: "View in English" }).click(); await expect(p.locator("h1")).toHaveText("Just ask us"); await expect(p.locator(".offer")).toHaveCount(0); await c.close();
  const d = await browser.newContext({ locale: "id-ID" }), q = await d.newPage(); await open(q, "/rempah?lang=en"); await expect(q.locator("h1")).toHaveText("Dry spices"); await q.locator(".lang").click(); await expect(q.locator("h1")).toHaveText("Rempah kering"); await q.reload(); await expect(q.locator("h1")).toHaveText("Rempah kering"); await d.close();
});
test("pembuka tetap diputar untuk pengunjung yang datang dari halaman lain", async ({ page }) => { await page.goto(U + "/kontak"); await page.waitForTimeout(4600); await page.locator(".logo").first().click(); await expect(page.locator(".skip")).toBeVisible(); await page.keyboard.press("Escape"); await expect(page.locator("h1")).toBeVisible(); await expect(page.locator(".bar")).toBeVisible(); });
test("tanpa JavaScript, menu dan judul tetap terlihat", async ({ browser }) => { const c = await browser.newContext({ javaScriptEnabled: false }), p = await c.newPage(); await p.goto(U); await expect(p.locator(".bar .logo")).toBeVisible(); await expect(p.locator("h1")).toBeVisible(); expect(await p.locator(".bar").evaluate((e) => getComputedStyle(e).opacity)).toBe("1"); await c.close(); });
test("bahasa Inggris tersimpan", async ({ page }) => { await open(page, "/rempah"); await page.locator(".lang").click(); await expect(page.locator("h1")).toHaveText("Dry spices"); await page.goto(U + "/kontak"); await expect(page.locator("h1")).toHaveText("Just ask us"); });
test("tanpa pengaturan, dasbor hanya berisi contoh", async ({ page }) => {
  await open(page, "/dasbor"); await expect(page.locator(".sample")).toContainText("Semua angka di sini contoh"); await expect(page.locator(".dash")).not.toContainText(/Laba|Modal|Grosir|WhatsApp/);
  for (const p of ["Harian", "Bulanan", "Tahunan"]) { await page.getByRole("button", { name: p }).click(); await expect(page.locator(".stat")).toHaveCount(4); await expect(page.locator("#ch-h")).toBeVisible(); }
});
test("gerak dikurangi tetap menampilkan poster", async ({ browser }) => { const c = await browser.newContext({ reducedMotion: "reduce" }), p = await c.newPage(); await open(p, "/rempah"); await expect.poll(() => p.locator(".tile").first().locator(".art path").count()).toBeGreaterThan(5); await c.close(); });
