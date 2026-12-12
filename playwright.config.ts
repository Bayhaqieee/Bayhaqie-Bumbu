import { defineConfig } from "@playwright/test";
/* Memakai Chrome yang terpasang. Menjalankan dua situs: tanpa pengaturan (contoh) dan dengan Shopee tiruan. */
export default defineConfig({
  testDir: "tests/e2e", fullyParallel: true, workers: 4, timeout: 45_000, reporter: "list",
  use: { channel: "chrome", locale: "id-ID", timezoneId: "Asia/Jakarta" },
  webServer: { command: "node tests/e2e/servers.mjs", url: "http://localhost:3102/kontak", timeout: 60_000, reuseExistingServer: false },
});
