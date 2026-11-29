#!/usr/bin/env node
/**
 * 建置 NPM 套件的 CSS（npm run build 呼叫）：
 *
 *   dist/core/cubby-ui.css / .min.css      全部元件（src/styles/lib.css）
 *   dist/core/css/base.css / .min.css      Tailwind preflight + 設計 token + 全域焦點與 reduced motion + 跨分類共用的 keyframes
 *   dist/core/css/<分類>.css / .min.css     各分類的元件（typography、basic、forms、data-display、feedback、
 *                                           overlay、navigation、content、layout、ai；依 components.css 的區段），
 *                                           需搭配 base.css 使用
 *   dist/tailwind/                          Tailwind CSS v4 原始碼入口（cubby-ui/tailwind.css）：theme、元件 CSS 原檔
 *
 * Tailwind 對 `bg-primary/8` 這類半透明修飾會輸出兩份：以編譯時色值計算的 fallback，以及包在
 * `@supports (color: color-mix(in lab, red, red))` 內、引用 var(--color-*) 的版本。瀏覽器支援基準（Baseline 2024，
 * 見 README）的瀏覽器都支援這個 @supports 條件，fallback 永遠不會生效（還會在執行期改寫 token 時留下舊色），
 * 因此建置時把 @supports 內的宣告提出來取代 fallback（約減少 14% 的未壓縮大小）。
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "lightningcss";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const STYLES = resolve(ROOT, "src/styles");
const CACHE = resolve(ROOT, "node_modules/.cache/cubby-css");
const TAILWIND = resolve(ROOT, "node_modules/.bin/tailwindcss");

/** 瀏覽器支援基準（Baseline 2024），與 scripts/build-js.mjs 的 BROWSER_TARGETS 一致 */
const TARGETS = { chrome: 120 << 16, edge: 120 << 16, firefox: 121 << 16, safari: (17 << 16) | (2 << 8) };
const FALLBACK_SUPPORTS = "@supports (color: color-mix(in lab, red, red)) {";

/**
 * 把 `prop: fallback; @supports (color: color-mix(in lab, red, red)) { prop: value; }` 改寫為 `prop: value;`。
 * 只處理 @supports 內全是宣告（巢狀在規則內）的情形；內含規則的 @supports 原樣保留。
 * @param {string} css Tailwind 未壓縮的輸出
 */
export function unwrapColorMixFallbacks(css) {
  let out = "";
  let pos = 0;
  for (;;) {
    const at = css.indexOf(FALLBACK_SUPPORTS, pos);
    if (at === -1) return out + css.slice(pos);
    let depth = 0;
    let end = at + FALLBACK_SUPPORTS.length - 1;
    for (; end < css.length; end++) {
      if (css[end] === "{") depth++;
      else if (css[end] === "}" && --depth === 0) break;
    }
    const inner = css.slice(at + FALLBACK_SUPPORTS.length, end);
    if (inner.includes("{")) {
      out += css.slice(pos, end + 1);
      pos = end + 1;
      continue;
    }
    const decls = inner
      .split(";")
      .map((d) => d.trim())
      .filter(Boolean);
    const props = new Set(decls.map((d) => d.slice(0, d.indexOf(":")).trim()));
    // 往前找緊鄰的 fallback 宣告（同一區塊內，遇到 { 或 } 即停）並移除
    const lineStart = css.lastIndexOf("\n", at) + 1;
    const indent = css.slice(lineStart, at);
    const lines = css.slice(pos, lineStart).split("\n");
    for (let k = lines.length - 1; k >= 0 && props.size; k--) {
      const line = lines[k];
      if (/[{}]\s*$/.test(line)) break;
      const m = /^\s*([\w-]+)\s*:[^;]*;\s*$/.exec(line);
      if (m && props.has(m[1])) {
        props.delete(m[1]);
        lines.splice(k, 1);
      }
    }
    out += lines.join("\n") + decls.map((d, i) => (i ? "\n" + indent : indent) + d + ";").join("");
    pos = end + 1;
  }
}

function tailwind(entry) {
  const out = resolve(CACHE, relative(ROOT, entry).replace(/[\\/]/g, "__"));
  execFileSync(TAILWIND, ["-i", entry, "-o", out], { cwd: ROOT, stdio: ["ignore", "ignore", "pipe"] });
  return readFileSync(out, "utf8");
}

function minify(css, filename) {
  const { code } = transform({ filename, code: Buffer.from(css), minify: true, targets: TARGETS });
  return code.toString();
}

/** 寫出 <name>.css 與 <name>.min.css */
function emit(css, file) {
  mkdirSync(dirname(file), { recursive: true });
  const unwrapped = unwrapColorMixFallbacks(css);
  writeFileSync(file, unwrapped);
  writeFileSync(file.replace(/\.css$/, ".min.css"), minify(unwrapped, file));
}

/**
 * components.css 的分類區段：`/* ===== FORMS ===== *\/` 之後的 @import（依出現順序，即完整包內的順序）。
 * tests/e2e/css-bundles.spec.ts 共用。
 * @returns {{ slug: string, imports: string[] }[]} slug 為分類包檔名（`data-display`），imports 為元件 CSS 檔名
 */
export function categories() {
  const src = readFileSync(resolve(STYLES, "components.css"), "utf8");
  const out = [];
  let current = null;
  for (const line of src.split("\n")) {
    const heading = /\/\*\s*=+\s*(.+?)\s*=+\s*\*\//.exec(line);
    if (heading) {
      current = { slug: heading[1].toLowerCase().replace(/\s+/g, "-"), imports: [] };
      out.push(current);
      continue;
    }
    const imp = /@import\s+"\.\/components\/([\w-]+\.css)";/.exec(line);
    if (imp && current) current.imports.push(imp[1]);
  }
  return out;
}

export function buildCss() {
  rmSync(CACHE, { recursive: true, force: true });
  mkdirSync(CACHE, { recursive: true });
  const core = resolve(ROOT, "dist/core");
  const rel = (p) => relative(CACHE, p).replace(/\\/g, "/");

  // 完整包
  emit(tailwind(resolve(STYLES, "lib.css")), resolve(core, "cubby-ui.css"));

  // base + 分類包（分類包以 @reference 引用 theme：可 @apply token，但不重複輸出 token 與 preflight）
  rmSync(resolve(core, "css"), { recursive: true, force: true });
  const baseEntry = resolve(CACHE, "base.entry.css");
  writeFileSync(
    baseEntry,
    `@import "tailwindcss" source(none);\n@import "${rel(resolve(STYLES, "theme.css"))}";\n@import "${rel(resolve(STYLES, "motion.css"))}";\n`,
  );
  emit(tailwind(baseEntry), resolve(core, "css/base.css"));
  const groups = categories();
  for (const group of groups) {
    const entry = resolve(CACHE, `${group.slug}.entry.css`);
    const imports = group.imports.map((f) => `  @import "${rel(resolve(STYLES, "components", f))}";`).join("\n");
    writeFileSync(
      entry,
      `@reference "tailwindcss";\n@reference "${rel(resolve(STYLES, "theme.css"))}";\n@layer components {\n${imports}\n}\n`,
    );
    emit(tailwind(entry), resolve(core, `css/${group.slug}.css`));
  }

  // Tailwind 原始碼入口：原樣複製（由使用者的 Tailwind 編譯）
  const tw = resolve(ROOT, "dist/tailwind");
  rmSync(tw, { recursive: true, force: true });
  mkdirSync(resolve(tw, "components"), { recursive: true });
  copyFileSync(resolve(STYLES, "tailwind.css"), resolve(tw, "index.css"));
  for (const f of ["theme.css", "motion.css", "components.css"]) copyFileSync(resolve(STYLES, f), resolve(tw, f));
  for (const f of readdirSync(resolve(STYLES, "components"))) {
    copyFileSync(resolve(STYLES, "components", f), resolve(tw, "components", f));
  }
  return groups.map((g) => g.slug);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const groups = buildCss();
  console.log(`✓ CSS → dist/core/cubby-ui.css、dist/core/css/{base,${groups.join(",")}}.css、dist/tailwind/`);
}
