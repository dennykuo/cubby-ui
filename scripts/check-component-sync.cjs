#!/usr/bin/env node
/**
 * check-component-sync.cjs
 * ---------------------------------------------------------------------------
 * 防止元件清單在多個來源間漂移。以 src/data/component-nav.ts（sidebar 與
 * prev/next 導航的 single source of truth）為基準，交叉比對：
 *   1. 文檔頁面    src/pages/components/<slug>.astro      （依 slug 逐字比對）
 *   2. i18n 翻譯   src/i18n/pages/components/<slug>.ts     （依 slug 逐字比對）
 *   3. CSS 檔案    src/styles/components/<slug>.css        （依 slug，套 CSS_ALIAS）
 *   4. 元件中繼資料 src/components/meta/<slug>.md 的 name   （依 name，套 NAME_ALIAS；components.json 與
 *      llms.txt 由它產生，README 分類表由 component-nav.ts 產生，是否為最新由 npm run meta:check 檢查）
 *
 * 另外比對互動 JS 與 data-* 屬性清單：
 *   5. src/scripts/{index.js, core/, components/} 使用的所有 `data-cu-*`
 *      （字面字串，以及 `el.dataset.cuXxx` / `el.dataset["cuXxx"]` 還原的屬性名）
 *      ⇔ src/scripts/data-attrs.json（cubby-ui.d.ts 的 DATA_ATTRS 與執行期常數由它產生；雙向皆須一致）
 *
 * 以及 Laravel Blade 元件的註冊程式：
 *   6. README / Laravel 指南 / AI 文件產生器 / 文檔站 / ServiceProvider stub / render smoke test
 *      的 `anonymousComponentPath(…)` 一律只傳路徑（不帶前綴），路徑指到 dist/laravel/components
 *
 * 三種來源使用三套命名（slug / CSS 檔名 / 顯示名），下方別名表記錄已知分歧；
 * 任一來源缺漏或出現孤兒頁面時以非 0 結束，方便併入 CI / npm test。
 *
 * 用法：node scripts/check-component-sync.cjs [--verbose]
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const VERBOSE = process.argv.includes("--verbose");

/** 純文檔頁，無對應 cu- CSS class，不需出現在 CSS / components.json / llms.txt */
const DOC_ONLY = new Set(["color"]);

/** 顯示名稱的單複數分歧（nav 用複數，manifest 用單數）：正規化後視為等價 */
const NAME_ALIAS = { paragraphs: "paragraph", lists: "list", links: "link" };

/** nav slug 與 CSS 檔名分歧（nav 用全名，CSS 檔用短名） */
const CSS_ALIAS = {
  "resizable-panels": "resizable",
  "segmented-control": "segmented",
  "stat-card": "stat",
};

/** 顯示名稱 → 可比對 key */
function normName(s) {
  const k = s.toLowerCase().replace(/\s+/g, "-");
  return NAME_ALIAS[k] || k;
}

const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const listSlugs = (rel, ext) =>
  fs
    .readdirSync(path.join(ROOT, rel))
    .filter((f) => f.endsWith(ext))
    .map((f) => f.slice(0, -ext.length));

// --- 基準：component-nav.ts 的 /components/ 導航項 --------------------------
const navItems = [
  ...read("src/data/component-nav.ts").matchAll(/name:\s*"([^"]+)",\s*path:\s*"\/components\/([^"]+)"/g),
].map((m) => ({ name: m[1], slug: m[2] }));
const navSlugs = new Set(navItems.map((i) => i.slug));

// --- 其餘來源 ---------------------------------------------------------------
const pageSlugs = new Set(listSlugs("src/pages/components", ".astro"));
const i18nSlugs = new Set(listSlugs("src/i18n/pages/components", ".ts"));
const cssFiles = new Set(listSlugs("src/styles/components", ".css"));

const metaNameKeys = new Set(
  fs
    .readdirSync(path.join(ROOT, "src/components/meta"))
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .map((f) => {
      const m = /^---\n([\s\S]*?)\n---\n/.exec(read(`src/components/meta/${f}`));
      return normName(m ? JSON.parse(m[1]).name : f);
    }),
);

// --- 比對 -------------------------------------------------------------------
const problems = [];

for (const { name, slug } of navItems) {
  if (!pageSlugs.has(slug)) problems.push(`頁面缺漏：nav「${name}」(${slug}) 無 src/pages/components/${slug}.astro`);
  if (!i18nSlugs.has(slug)) problems.push(`i18n 缺漏：nav「${name}」(${slug}) 無 src/i18n/pages/components/${slug}.ts`);

  if (DOC_ONLY.has(slug)) continue;
  const cssRaw = CSS_ALIAS[slug] || slug;
  const cssSlug = NAME_ALIAS[cssRaw] || cssRaw; // 同時消化短名與單複數分歧
  if (!cssFiles.has(cssSlug)) problems.push(`CSS 缺漏：nav「${name}」無 src/styles/components/${cssSlug}.css`);
  const nameKey = normName(name);
  if (!metaNameKeys.has(nameKey))
    problems.push(`元件中繼資料缺漏：nav「${name}」沒有對應的 src/components/meta/*.md（name 欄位）`);
}

for (const slug of pageSlugs)
  if (!navSlugs.has(slug)) problems.push(`孤兒頁面：src/pages/components/${slug}.astro 未列於 component-nav.ts`);

// --- data-cu-* 屬性：JS 實作 ⇔ data-attrs.json --------------------------------
const ATTR_RE = /data-cu-[a-z0-9-]+/g;
/** `el.dataset.cuMinSize` / `el.dataset["cuMinSize"]` 形式的存取（屬性名不會以 data-cu-* 字面出現） */
const DATASET_RE = /\bdataset(?:\.(cu[A-Z][A-Za-z0-9]*)|\[\s*["'](cu[A-Z][A-Za-z0-9]*)["']\s*\])/g;
/** dataset 的 camelCase 名稱還原為 data-* 屬性名（`cuMinSize` → `data-cu-min-size`） */
const datasetToAttr = (name) => "data-" + name.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
/** 原始碼中出現的所有 data-cu-* 屬性（字面字串 + dataset 存取） */
function collectAttrs(src) {
  const attrs = src.match(ATTR_RE) || [];
  for (const m of src.matchAll(DATASET_RE)) attrs.push(datasetToAttr(m[1] || m[2]));
  return attrs;
}
/** 遞迴收集 src/scripts/ 下的互動元件 ESM 原始檔（排除 playground.js 與型別檔） */
function listLibSources(dir) {
  const out = [];
  for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listLibSources(rel));
    // data-attrs.js 由 data-attrs.json 產生（列出全部屬性），不算使用
    else if (entry.name.endsWith(".js") && entry.name !== "playground.js" && entry.name !== "data-attrs.js")
      out.push(rel);
  }
  return out;
}
const jsSources = listLibSources("src/scripts");
const jsAttrs = new Set(jsSources.flatMap((rel) => collectAttrs(read(rel))));
const dtsAttrs = new Set(JSON.parse(read("src/scripts/data-attrs.json")).map((e) => e.attr));
for (const a of jsAttrs)
  if (!dtsAttrs.has(a))
    problems.push(
      `DATA_ATTRS 缺漏：src/scripts/ 使用 \`${a}\`，src/scripts/data-attrs.json 未列出（再執行 npm run meta:build）`,
    );
for (const a of dtsAttrs)
  if (!jsAttrs.has(a)) problems.push(`DATA_ATTRS 孤兒：src/scripts/data-attrs.json 列出 \`${a}\`，src/scripts/ 未使用`);

// --- Laravel Blade 註冊程式：文件 ⇔ ServiceProvider stub ⇔ render smoke test ------
// 套件只支援一種註冊：路徑指到 dist/laravel/components、不帶前綴，以 <x-cu.*> 使用（原因見 agent-guide/packaging-and-js.md 的 Blade 說明）。
const BLADE_REGISTRATION_SOURCES = [
  "README.md",
  "stubs/laravel/README.md",
  "stubs/laravel/CubbyUiServiceProvider.php",
  "scripts/blade/generate-ai-docs.cjs",
  "src/pages/laravel.astro",
  "tests/blade-render/bootstrap.php",
];
const BLADE_COMPONENTS_PATH_RE = /node_modules\/cubby-ui\/dist\/laravel\/components$/;
/** 唯一允許的呼叫形狀：只傳一個路徑（`base_path('…')` 或 `$path` 變數），不帶前綴 */
const BLADE_REGISTRATION_CALL_RE =
  /Blade::anonymousComponentPath\(\s*(?:base_path\(\s*(['"])[^'"]*\1\s*\)|\$\w+)\s*\)/y;

let bladeRegistrationCalls = 0;
for (const rel of BLADE_REGISTRATION_SOURCES) {
  if (!fs.existsSync(path.join(ROOT, rel))) {
    problems.push(`Laravel 註冊缺漏：找不到 ${rel}（檔案搬移時同步更新 BLADE_REGISTRATION_SOURCES）`);
    continue;
  }
  const src = read(rel);
  // 只比對 Blade facade 的呼叫；render.php 另以獨立 compiler 驗證早期文件的帶前綴註冊，不在此列
  const calls = [...src.matchAll(/Blade::anonymousComponentPath\(/g)];
  if (calls.length === 0) problems.push(`Laravel 註冊缺漏：${rel} 找不到 Blade::anonymousComponentPath(…)`);
  for (const m of calls) {
    bladeRegistrationCalls++;
    BLADE_REGISTRATION_CALL_RE.lastIndex = m.index;
    if (!BLADE_REGISTRATION_CALL_RE.test(src)) {
      const line = src.slice(0, m.index).split("\n").length;
      problems.push(
        `Laravel 註冊不一致：${rel}:${line} 的 anonymousComponentPath(…) 應只傳路徑（不帶前綴，以 <x-cu.*> 使用）`,
      );
    }
  }
  // 路徑字面量（含 ServiceProvider 的 config 預設值與 monorepo 註解範例）一律指到 components 資料夾本身
  for (const [, p] of src.matchAll(/base_path\(\s*['"]([^'"]*cubby-ui[^'"]*)['"]\s*\)/g))
    if (!BLADE_COMPONENTS_PATH_RE.test(p))
      problems.push(`Laravel 註冊路徑錯誤：${rel} 的 base_path('${p}') 應指到 dist/laravel/components`);
}

// --- 輸出 -------------------------------------------------------------------
const counts = {
  nav: navItems.length,
  pages: pageSlugs.size,
  i18n: i18nSlugs.size,
  css: cssFiles.size,
  meta: metaNameKeys.size,
  "js sources": jsSources.length,
  "data-cu-* (js)": jsAttrs.size,
  "data-cu-* (data-attrs.json)": dtsAttrs.size,
  "Laravel 註冊呼叫": bladeRegistrationCalls,
};
if (VERBOSE) console.log("來源計數：", JSON.stringify(counts, null, 2));

if (problems.length === 0) {
  console.log(
    `✓ 元件清單同步：${navItems.length} 個導航項在所有來源一致` + `（DOC_ONLY 例外：${[...DOC_ONLY].join(", ")}）`,
  );
  console.log(
    `✓ DATA_ATTRS 同步：${jsAttrs.size} 個 data-cu-* 屬性在 src/scripts/（${jsSources.length} 個模組）與 data-attrs.json 一致`,
  );
  console.log(
    `✓ Laravel 註冊同步：${BLADE_REGISTRATION_SOURCES.length} 個來源的 ${bladeRegistrationCalls} 處 anonymousComponentPath(…) 皆只傳 components 路徑`,
  );
  process.exit(0);
}
console.error(`✗ 元件清單同步發現 ${problems.length} 處問題：\n`);
for (const p of problems) console.error("  • " + p);
console.error("\n各來源計數：", JSON.stringify(counts));
process.exit(1);
