import { defineConfig, devices } from "@playwright/test";

/**
 * Playwright E2E 設定
 * ---------------------------------------------------------------------------
 * 測試對象是 `dist/core/cubby-ui.{css,js}`（實際出貨的產物），而非 Astro 文檔站，
 * 因此執行前必須先 `npm run build`（`npm ci` 的 prepare 已包含）。
 * fixture 為 `tests/e2e/fixtures/*.html` 靜態頁面，透過 file:// 直接載入。
 *
 * 環境變數：
 *   PLAYWRIGHT_CHROMIUM_EXECUTABLE — 指定既有 Chromium 執行檔，
 *     適用於無法下載 Playwright 瀏覽器的離線／受限網路環境（只影響 chromium project，
 *     無法下載 Firefox / WebKit 時以 `--project=chromium` 只跑 Chromium）。
 */
/** 只在 Chromium 執行的 spec（見 projects 的說明） */
const CHROMIUM_ONLY = ["**/docs-smoke.spec.ts", "**/examples.spec.ts", "**/forced-colors.spec.ts"];

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: {
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
          ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE }
          : {},
      },
    },
    // 瀏覽器支援基準（Baseline 2024，見 README）：互動元件 spec 另在 Firefox / WebKit 執行。
    // 文檔站 smoke 與範例照抄檢查只驗證標記（與瀏覽器無關），forced colors 模擬僅 Chromium 支援，皆只在 chromium 跑。
    { name: "firefox", use: { ...devices["Desktop Firefox"] }, testIgnore: CHROMIUM_ONLY },
    { name: "webkit", use: { ...devices["Desktop Safari"] }, testIgnore: CHROMIUM_ONLY },
  ],
});
