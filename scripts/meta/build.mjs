#!/usr/bin/env node
/**
 * 由單一來源產生元件中繼資料（npm run meta:build；CI 以 --check 檢查是否為最新）：
 *
 *   src/components/meta/<slug>.md      每個元件一個檔案：JSON frontmatter = components.json 的元件條目，
 *                                       本文 = llms.txt 中該元件的段落
 *   src/components/meta/_components.json  components.json 的外層欄位與元件順序（version 取自 package.json）
 *   src/components/meta/_llms.md          llms.txt 的版型：{{component:Name}} 由對應元件的本文取代
 *   src/data/component-nav.ts + src/i18n/ui.ts  README「元件分類」表
 *   src/scripts/data-attrs.json            cubby-ui.d.ts 的 DATA_ATTRS 型別與執行期常數 src/scripts/data-attrs.js
 *
 * 產生的檔案：components.json、llms.txt、README.md（分類表區段）、src/scripts/cubby-ui.d.ts（DATA_ATTRS 區段）、
 * src/scripts/data-attrs.js。不要直接編輯這些內容，改對應的來源後重新產生。
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as prettier from "prettier";
import { componentCssClasses } from "../lib/css-classes.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const META_DIR = resolve(ROOT, "src/components/meta");
const CHECK = process.argv.includes("--check");
const read = (rel) => readFileSync(resolve(ROOT, rel), "utf8");

/** @returns {Map<string, { file: string, data: any, body: string }>} 依元件名稱 */
export function readMeta() {
  const out = new Map();
  for (const file of readdirSync(META_DIR).sort()) {
    if (!file.endsWith(".md") || file.startsWith("_")) continue;
    const src = readFileSync(resolve(META_DIR, file), "utf8");
    const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(src);
    if (!m) throw new Error(`${file}：缺少 JSON frontmatter（--- … ---）`);
    let data;
    try {
      data = JSON.parse(m[1]);
    } catch (err) {
      throw new Error(`${file}：frontmatter 不是合法 JSON（${err.message}）`);
    }
    if (out.has(data.name)) throw new Error(`${file}：元件名稱「${data.name}」重複`);
    out.set(data.name, { file, data, body: m[2].replace(/\n$/, "") });
  }
  return out;
}

async function buildComponentsJson(meta) {
  const tmpl = JSON.parse(read("src/components/meta/_components.json"));
  const pkg = JSON.parse(read("package.json"));
  const missing = tmpl.components.filter((n) => !meta.has(n));
  if (missing.length) throw new Error(`_components.json 列出但沒有 meta 檔：${missing.join(", ")}`);
  const unlisted = [...meta.keys()].filter((n) => !tmpl.components.includes(n));
  if (unlisted.length) throw new Error(`meta 檔未列入 _components.json 的 components：${unlisted.join(", ")}`);
  const { $schema, ...rest } = tmpl;
  const doc = {
    $schema,
    $comment: "Generated from src/components/meta/ — do not edit (npm run meta:build)",
    ...rest,
    version: pkg.version,
    components: tmpl.components.map((n) => meta.get(n).data),
  };
  const options = (await prettier.resolveConfig(resolve(ROOT, "components.json"))) || {};
  return prettier.format(JSON.stringify(doc, null, 2), { ...options, parser: "json" });
}

function buildLlms(meta) {
  const layout = read("src/components/meta/_llms.md");
  const used = new Set();
  const out = layout.replace(/\{\{component:([^}]+)\}\}/g, (_, name) => {
    if (!meta.has(name)) throw new Error(`_llms.md 引用了不存在的元件「${name}」`);
    used.add(name);
    return meta.get(name).body;
  });
  const unused = [...meta.keys()].filter((n) => !used.has(n));
  if (unused.length) throw new Error(`meta 檔未出現在 _llms.md：${unused.join(", ")}`);
  // llms.txt 規格要求第一行是 H1，產生檔註記放在檔尾
  return (
    out.replace(/\n*$/, "\n") + "\n<!-- Generated from src/components/meta/ — do not edit (npm run meta:build) -->\n"
  );
}

/** README「元件分類」表（component-nav.ts 的 componentGroups 與 ui.ts 的英文分類標籤） */
/** component-nav.ts 的元件分類群組（依側邊欄順序）：key、i18n 標籤與元件名稱。README 分類表與分類檢查共用 */
function navGroups() {
  const navSrc = read("src/data/component-nav.ts");
  const uiSrc = read("src/i18n/ui.ts");
  return [...navSrc.matchAll(/\{\s*key:\s*"(\w+)"\s+as const,\s*items:\s*(\w+),?\s*\}/g)].map(([, key, varName]) => {
    const block = navSrc.match(new RegExp(`export const ${varName}: NavItem\\[\\] = \\[([\\s\\S]*?)\\];`));
    const label = uiSrc.match(new RegExp(`^\\s+${key}:\\s*["']([^"']+)["']`, "m"));
    return {
      key,
      label: label ? label[1] : key,
      names: block ? [...block[1].matchAll(/name:\s*"([^"]+)"/g)].map((m) => m[1]) : [],
    };
  });
}

/** nav 群組 key（沿用 i18n ui.ts 的鍵）與 meta category 寫法不同的對照 */
const NAV_KEY_CATEGORY = { layouts: "layout" };

/**
 * meta 的 category 必須與 component-nav.ts 的分類一致：分類以 nav 為準（側邊欄、README 分類表、CSS 分類包），
 * components.json 與 css-bundles.spec.ts 的分類歸屬檢查讀的是 meta。nav 沒有獨立頁的元件
 * （Link、List、Paragraph 併在 Typography 頁）不檢查。
 * @returns {string[]} 問題清單
 */
export function categoryMismatches(meta) {
  const navCategory = new Map();
  for (const g of navGroups()) for (const n of g.names) navCategory.set(n, NAV_KEY_CATEGORY[g.key] ?? g.key);
  const problems = [];
  for (const { file, data } of meta.values()) {
    const expected = navCategory.get(data.name);
    if (expected && expected !== data.category) {
      problems.push(`src/components/meta/${file}：category 為 "${data.category}"，component-nav.ts 為 "${expected}"`);
    }
  }
  return problems;
}

function buildReadme() {
  const groups = navGroups();
  const table = [
    "| 分類 | 元件 |",
    "|------|------|",
    ...groups.map((g) => `| ${g.label} | ${g.names.join(", ")} |`),
  ].join("\n");
  const readme = read("README.md");
  const START = "<!-- generated:component-table:start（npm run meta:build，來源 src/data/component-nav.ts）-->";
  const END = "<!-- generated:component-table:end -->";
  const a = readme.indexOf(START);
  const b = readme.indexOf(END);
  if (a === -1 || b === -1) throw new Error("README.md 缺少元件分類表的 generated 標記");
  return readme.slice(0, a + START.length) + "\n" + table + "\n" + readme.slice(b);
}

/** DATA_ATTRS：cubby-ui.d.ts 的型別區段與執行期常數 */
function buildDataAttrs() {
  const entries = JSON.parse(read("src/scripts/data-attrs.json"));
  const names = new Set();
  entries.forEach((e) => {
    if (names.has(e.name)) throw new Error(`data-attrs.json：名稱 ${e.name} 重複`);
    names.add(e.name);
  });
  const lines = ["  // Generated from src/scripts/data-attrs.json — do not edit (npm run meta:build)"];
  let group = null;
  entries.forEach((e) => {
    if (e.group !== group) {
      if (lines.length > 1) lines.push("");
      lines.push(`  // ${e.group}`);
      group = e.group;
    }
    lines.push(`  readonly ${e.name}: "${e.attr}";${e.note ? ` // ${e.note}` : ""}`);
  });
  const dts = read("src/scripts/cubby-ui.d.ts");
  const START = "export declare const DATA_ATTRS: {";
  const a = dts.indexOf(START);
  const b = dts.indexOf("\n};", a);
  const nextDts = dts.slice(0, a + START.length) + "\n" + lines.join("\n") + dts.slice(b);
  const js = [
    "// Generated from src/scripts/data-attrs.json — do not edit (npm run meta:build)",
    "/** Cubby UI 互動元件使用的全部 data-* 屬性（以程式產生 HTML 時引用，避免拼錯） */",
    "export const DATA_ATTRS = Object.freeze({",
    ...entries.map((e) => `  ${e.name}: "${e.attr}",`),
    "});",
    "",
  ].join("\n");
  return { dts: nextDts, js };
}

/**
 * 文件引用的 `cu-*` class 必須存在於元件 CSS：meta 檔（components.json 條目與 llms.txt 段落）與 _llms.md 版型。
 * `data-cu-*`、`--cu-*` 與 `cu-x-{size}` / `cu-x-N` / `cu-x-*` 這類樣板寫法不算 class。
 * @returns {string[]} 問題清單
 */
export function unknownClasses(meta) {
  const known = new Set(componentCssClasses());
  const sources = [...meta.values()].map((m) => [
    `src/components/meta/${m.file}`,
    read(`src/components/meta/${m.file}`),
  ]);
  sources.push(["src/components/meta/_llms.md", read("src/components/meta/_llms.md")]);
  const problems = [];
  for (const [rel, text] of sources) {
    const missing = new Set();
    for (const m of text.matchAll(/(?<![\w-])cu-[a-z0-9-]*[a-z0-9](?:\/[0-9]+)?(?![\w{*/-])/g)) {
      if (!known.has(m[0])) missing.add(m[0]);
    }
    if (missing.size) problems.push(`${rel}：${[...missing].join(", ")}`);
  }
  return problems;
}

async function main() {
  const meta = readMeta();
  const unknown = unknownClasses(meta);
  if (unknown.length) {
    console.error("✗ 文件引用了元件 CSS 沒有定義的 class：");
    unknown.forEach((p) => console.error("  • " + p));
    process.exit(1);
  }
  const mismatched = categoryMismatches(meta);
  if (mismatched.length) {
    console.error("✗ 元件 meta 的 category 與 component-nav.ts 的分類不一致：");
    mismatched.forEach((p) => console.error("  • " + p));
    process.exit(1);
  }
  const { dts, js } = buildDataAttrs();
  const outputs = [
    ["components.json", await buildComponentsJson(meta)],
    ["llms.txt", buildLlms(meta)],
    ["README.md", buildReadme()],
    ["src/scripts/cubby-ui.d.ts", dts],
    ["src/scripts/data-attrs.js", js],
  ];
  const stale = outputs.filter(([rel, content]) => {
    let current = null;
    try {
      current = read(rel);
    } catch {
      current = null;
    }
    return current !== content;
  });
  if (CHECK) {
    if (stale.length) {
      console.error("✗ 以下產生的檔案不是最新（請執行 npm run meta:build）：");
      stale.forEach(([rel]) => console.error("  • " + rel));
      process.exit(1);
    }
    console.log(`✓ 元件中繼資料：${meta.size} 個元件，產生的檔案皆為最新`);
    return;
  }
  stale.forEach(([rel, content]) => writeFileSync(resolve(ROOT, rel), content));
  console.log(
    `✓ 元件中繼資料：${meta.size} 個元件，更新 ${stale.length} 個檔案${stale.length ? "（" + stale.map(([r]) => r).join("、") + "）" : ""}`,
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
