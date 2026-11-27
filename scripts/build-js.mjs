#!/usr/bin/env node
/**
 * build-js.mjs
 * ---------------------------------------------------------------------------
 * 以 esbuild 將 ESM 原始碼（src/scripts/index.js + core/ + components/）打包成
 * 單一 UMD 檔 dist/core/cubby-ui.js，支援 `require()`、AMD `define()` 與
 * `window.CubbyUI` 三種載入方式，行為與拆分前的手寫 UMD 檔一致。
 *
 * esbuild 本身不輸出 UMD，因此以 iife + globalName 產生內層，再用 banner / footer
 * 包上 UMD wrapper。壓縮版（cubby-ui.min.js）仍由 package.json 的 terser 步驟產生。
 *
 * 另輸出按需引入用的 ESM（dist/esm/）：`index.js`（全量 + 自動初始化，同 UMD）、`core.js`（只有核心，
 * 不自動初始化）、`components/<name>.js`（各元件定義）；共用程式碼拆在 `chunks/`，核心狀態只有一份。
 *
 * 用法：
 *   node scripts/build-js.mjs            # 輸出 dist/core/cubby-ui.js 與 dist/esm/
 *   import { buildCubbyUiJs } from "./scripts/build-js.mjs"  // astro.config.mjs 於 dev / build 前呼叫
 */
import { mkdirSync, readdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildSync } from "esbuild";

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)), "..");
export const ENTRY = resolve(ROOT, "src/scripts/index.js");
export const OUTFILE = resolve(ROOT, "dist/core/cubby-ui.js");
export const ESM_OUTDIR = resolve(ROOT, "dist/esm");
const COMPONENTS_DIR = resolve(ROOT, "src/scripts/components");
/** components/ 下不是元件定義的模組（共用 helper 與清單） */
const NON_COMPONENT_MODULES = new Set(["index.js", "calendar.js"]);

/** 瀏覽器支援基準（Baseline 2024）：esbuild 依此決定語法降級 */
export const BROWSER_TARGETS = ["chrome120", "edge120", "firefox121", "safari17.2"];

const BANNER = `/**
 * Cubby UI — Interactive component scripts
 * Framework-agnostic, vanilla JS (UMD)
 * Built from src/scripts/ — do not edit directly.
 */
(function (root, factory) {
  if (typeof define === "function" && define.amd) {
    define([], factory);
  } else if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CubbyUI = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {`;

const FOOTER = `  return __cubbyUI.default;
});`;

/**
 * 同步打包，讓 Vite plugin 能在模組解析前完成（dev server 啟動 / astro build 開始時）。
 * @param {{ outfile?: string, minify?: boolean }} [options]
 * @returns {string} 輸出檔路徑
 */
export function buildCubbyUiJs(options = {}) {
  const outfile = options.outfile || OUTFILE;
  mkdirSync(dirname(outfile), { recursive: true });
  buildSync({
    entryPoints: [ENTRY],
    outfile,
    bundle: true,
    format: "iife",
    globalName: "__cubbyUI",
    // 瀏覽器支援基準（Baseline 2024），與 README「瀏覽器支援」及 tsconfig.scripts.json 的 lib 一致
    target: BROWSER_TARGETS,
    charset: "utf8",
    banner: { js: BANNER },
    footer: { js: FOOTER },
    legalComments: "none",
    minify: !!options.minify,
    logLevel: "warning",
  });
  return outfile;
}

/**
 * 輸出 dist/esm/（按需引入）。
 * @returns {string} 輸出資料夾
 */
export function buildCubbyUiEsm() {
  rmSync(ESM_OUTDIR, { recursive: true, force: true });
  /** @type {Record<string, string>} */
  const entryPoints = {
    index: ENTRY,
    core: resolve(ROOT, "src/scripts/core/public.js"),
  };
  for (const file of readdirSync(COMPONENTS_DIR)) {
    if (!file.endsWith(".js") || NON_COMPONENT_MODULES.has(file)) continue;
    entryPoints["components/" + file.slice(0, -3)] = resolve(COMPONENTS_DIR, file);
  }
  buildSync({
    entryPoints,
    outdir: ESM_OUTDIR,
    bundle: true,
    splitting: true,
    format: "esm",
    target: BROWSER_TARGETS,
    charset: "utf8",
    chunkNames: "chunks/[name]-[hash]",
    legalComments: "none",
    logLevel: "warning",
  });
  return ESM_OUTDIR;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log("✓ cubby-ui.js →", buildCubbyUiJs());
  console.log("✓ ESM →", buildCubbyUiEsm());
}
