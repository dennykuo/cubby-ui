#!/usr/bin/env node
/**
 * 公開介面快照（API.md 的「穩定介面」）：
 *
 *   npm run api:snapshot   更新 api-snapshot.json
 *   npm run api:check      CI：快照必須與目前的公開介面一致
 *
 * 收集：CSS class（src/styles/components/）、CSS 變數（設計 token 與元件的 --cu-*）、data-cu-* 屬性
 * （src/scripts/data-attrs.json）、事件（互動元件定義的 events / legacyEvents）、JS API（CubbyUI 與
 * cubby-ui/esm/core 的匯出）、Blade 元件與 props（元件規格）。
 *
 * 移除或改名（快照有、目前沒有）屬於破壞性變更：.changeset/ 內必須有標註「破壞性變更」或「棄用」的
 * changeset，否則 api:snapshot 拒絕更新、api:check 失敗。新增項目只需要更新快照。
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { mkdirSync, rmSync } from "node:fs";
import { build } from "esbuild";
import { loadSpecSystem } from "./spec/load.mjs";
import { componentCssClasses } from "./lib/css-classes.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SNAPSHOT = resolve(ROOT, "api-snapshot.json");
const CHECK = process.argv.includes("--check");
const read = (rel) => readFileSync(resolve(ROOT, rel), "utf8");
const sorted = (iter) => [...new Set(iter)].sort();

function cssVariables() {
  const theme = read("src/styles/theme.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const out = [...theme.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)].map((m) => m[1]).filter((v) => !v.startsWith("--tw-"));
  for (const f of readdirSync(resolve(ROOT, "src/styles/components"))) {
    // 元件宣告或引用的 --cu-* 自訂屬性（例如由 style 屬性設定的 --cu-marquee-duration）
    for (const m of read(`src/styles/components/${f}`).matchAll(/(--cu-[a-z0-9-]+)\s*[:,)]/g)) out.push(m[1]);
  }
  return sorted(out);
}

/** 以 esbuild 打包互動元件與公開核心，在 Node 中取得元件定義與匯出（不初始化，沒有 DOM） */
async function jsSurface() {
  const outdir = resolve(ROOT, `node_modules/.cache/cubby-api-${process.pid}`);
  mkdirSync(outdir, { recursive: true });
  const entry = resolve(outdir, "entry.js");
  writeFileSync(
    entry,
    [
      `export { components } from ${JSON.stringify(resolve(ROOT, "src/scripts/components/index.js"))};`,
      `export * as core from ${JSON.stringify(resolve(ROOT, "src/scripts/core/public.js"))};`,
      `export { default as CubbyUI } from ${JSON.stringify(resolve(ROOT, "src/scripts/index.js"))};`,
    ].join("\n"),
  );
  await build({
    entryPoints: [entry],
    outfile: resolve(outdir, "bundle.mjs"),
    bundle: true,
    format: "esm",
    logLevel: "error",
  });
  try {
    const mod = await import(pathToFileURL(resolve(outdir, "bundle.mjs")).href);
    const events = [];
    for (const def of mod.components) {
      (def.events || []).forEach((t) => events.push(`cu:${def.name}:${t}`));
      Object.values(def.legacyEvents || {}).forEach((legacy) => events.push(`${legacy} (deprecated)`));
    }
    return {
      components: sorted(mod.components.map((d) => d.name)),
      events: sorted(events),
      jsApi: sorted([
        ...Object.keys(mod.CubbyUI).map((k) => `CubbyUI.${k}`),
        ...Object.keys(mod.core).map((k) => `esm/core:${k}`),
      ]),
    };
  } finally {
    rmSync(outdir, { recursive: true, force: true });
  }
}

async function bladeSurface() {
  const system = await loadSpecSystem();
  const out = {};
  for (const spec of [...system.specs].sort((a, b) => (a.blade < b.blade ? -1 : 1))) {
    const props = {};
    for (const p of spec.props) {
      props[p.name] = p.type === "enum" ? (p.values || []).map(String).join(" | ") : p.type;
      if (p.default !== undefined) props[p.name] += ` = ${JSON.stringify(p.default)}`;
      if (p.required) props[p.name] += " (required)";
    }
    out[`x-cu.${spec.blade}`] = props;
  }
  return out;
}

export async function collect() {
  const js = await jsSurface();
  return {
    cssClasses: componentCssClasses(),
    cssVariables: cssVariables(),
    dataAttributes: sorted(JSON.parse(read("src/scripts/data-attrs.json")).map((e) => e.attr)),
    interactiveComponents: js.components,
    events: js.events,
    jsApi: js.jsApi,
    blade: await bladeSurface(),
  };
}

/** 快照有、目前沒有的項目（Blade props 以「元件 prop」表示） */
function removals(before, after) {
  const out = [];
  for (const key of Object.keys(before)) {
    if (Array.isArray(before[key])) {
      const now = new Set(after[key] || []);
      before[key].filter((v) => !now.has(v)).forEach((v) => out.push(`${key}: ${v}`));
    } else {
      for (const [comp, props] of Object.entries(before[key])) {
        if (!after[key][comp]) out.push(`${key}: ${comp}`);
        else
          Object.entries(props).forEach(([name, sig]) => {
            if (after[key][comp][name] !== sig) out.push(`${key}: ${comp} ${name}（${sig}）`);
          });
      }
    }
  }
  return out;
}

function hasBreakingChangeset() {
  return readdirSync(resolve(ROOT, ".changeset"))
    .filter((f) => f.endsWith(".md") && f !== "README.md")
    .some((f) => /破壞性變更|棄用/.test(read(`.changeset/${f}`)));
}

const current = await collect();
let previous = null;
try {
  previous = JSON.parse(readFileSync(SNAPSHOT, "utf8"));
} catch {
  previous = null;
}
const removed = previous ? removals(previous, current) : [];
const serialized = JSON.stringify(current, null, 2) + "\n";

if (removed.length && !hasBreakingChangeset()) {
  console.error("✗ 公開介面有移除或改名，但 .changeset/ 沒有標註「破壞性變更」或「棄用」的 changeset：");
  removed.slice(0, 50).forEach((r) => console.error("  • " + r));
  process.exit(1);
}
if (CHECK) {
  if (!previous || readFileSync(SNAPSHOT, "utf8") !== serialized) {
    console.error("✗ api-snapshot.json 與目前的公開介面不一致，請執行 npm run api:snapshot 並檢查差異");
    if (removed.length) removed.slice(0, 20).forEach((r) => console.error("  − " + r));
    process.exit(1);
  }
  console.log("✓ 公開介面與 api-snapshot.json 一致");
} else {
  writeFileSync(SNAPSHOT, serialized);
  console.log(
    `✓ api-snapshot.json 已更新${removed.length ? `（移除 ${removed.length} 項，已有對應的破壞性變更 changeset）` : ""}`,
  );
}
