import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Page } from "@playwright/test";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const ROOT = resolve(HERE, "../..");
const DIST_CSS = resolve(ROOT, "dist/core/cubby-ui.css");
const DIST_JS = resolve(ROOT, "dist/core/cubby-ui.js");

/** 回傳 fixture 頁面的 file:// URL；dist 未建置時直接拋錯提示 */
export function fixtureUrl(name: string): string {
  if (!existsSync(DIST_CSS) || !existsSync(DIST_JS)) {
    throw new Error("找不到 dist/core/cubby-ui.{css,js}，請先執行 `npm run build`。");
  }
  return pathToFileURL(resolve(HERE, "fixtures", `${name}.html`)).href;
}

/** 開啟 fixture 並等待 CubbyUI 完成初始化 */
export async function openFixture(page: Page, name: string): Promise<void> {
  await page.goto(fixtureUrl(name));
  await page.waitForFunction(() => typeof (window as any).CubbyUI !== "undefined");
}

/**
 * 以鍵盤 Tab / Shift+Tab 移動焦點。macOS 上的 WebKit 依系統「鍵盤導覽」預設只停在文字欄位，
 * 按鈕、連結要按 Option+Tab 才會走訪（Safari 的行為）；其他瀏覽器與 Linux 的 WebKit 一般 Tab 即可。
 */
export async function pressTab(page: Page, options: { shift?: boolean } = {}): Promise<void> {
  const webkitOnMac = process.platform === "darwin" && page.context().browser()?.browserType().name() === "webkit";
  await page.keyboard.press(`${webkitOnMac ? "Alt+" : ""}${options.shift ? "Shift+" : ""}Tab`);
}

/**
 * 停用所有 transition。狀態切換（加 class、切 forced colors 等）後立刻讀 computed style 的測試需要：
 * 否則讀到的是過渡中的值，兩個狀態可能剛好同色（CI 較慢時才會出現的 flaky）。
 */
export async function disableTransitions(page: Page): Promise<void> {
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; }" });
}

/** 假時鐘的起點；元件不依賴實際日期，只要固定即可 */
const CLOCK_START = Date.parse("2026-01-01T00:00:00Z");

/**
 * 安裝假時鐘並暫停，之後只有 clock.runFor() / fastForward() 會推進時間。
 * 只呼叫 clock.install() 時時間仍以真實速度流動（直到 pauseAt），「runFor(4_900) 後還在、再 200ms 消失」
 * 這類邊界斷言會被測試步驟之間的真實時間吃掉，CI 或平行負載較重時偶發失敗。
 * 在開啟頁面前呼叫；頁面已開啟時呼叫後需 page.reload()，頁面腳本才會改用假時鐘（暫停狀態會保留）。
 */
export async function installPausedClock(page: Page): Promise<void> {
  await page.clock.install({ time: CLOCK_START });
  await page.clock.pauseAt(CLOCK_START + 1000);
}
