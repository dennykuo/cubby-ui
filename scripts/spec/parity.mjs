#!/usr/bin/env node
/**
 * 元件規格的等價比對（npm run test:spec）。
 *
 * 對每個規格依 props schema 取樣（src/spec/samples.ts），分別渲染：
 *   - Astro：src/components/ui/<Name>.astro（由規格產生；以 Vite + Astro Container API 渲染）
 *   - Blade：規格產生的 Blade 元件（暫存目錄；tests/blade-render/render-cases.php 以 illuminate/view 渲染）
 * 以 parse5 正規化（屬性排序、class / style 正規化、空白摺疊、去除 data-astro-*）後比較：兩個目標的 HTML 必須相同。
 *
 * 選項：
 *   --only Button,Select   只比對指定元件
 *   --ref-git <rev>        另以 git 版本 <rev> 的 src/components/ui/<Name>.astro 為基準，比對產生的 Astro 與它相同
 *                          （由手寫元件遷移到規格時使用）
 *   --no-blade             只比對 Astro（無 PHP 環境時）
 *   --verbose              列出每個取樣
 */
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { parseFragment, defaultTreeAdapter, html as parse5Html } from "parse5";
import { createServer } from "vite";
import { getViteConfig } from "astro/config";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { ROOT, loadSpecSystem } from "./load.mjs";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const value = (name) => {
  const i = args.indexOf(name);
  return i !== -1 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : null;
};
const VERBOSE = flag("--verbose");
const REF_GIT = value("--ref-git");
const WITH_BLADE = !flag("--no-blade");

const system = await loadSpecSystem();
const only = value("--only") ? new Set(value("--only").split(",")) : null;
const specs = system.specs.filter((s) => !only || only.has(s.name));
const SLOT_CONTENT = "Slot content";

// ── 正規化 ───────────────────────────────────────────────

const CONTEXT = {
  tr: "tbody",
  td: "tr",
  th: "tr",
  tbody: "table",
  thead: "table",
  tfoot: "table",
  caption: "table",
  col: "colgroup",
};
function normalize(html) {
  const first = /^\s*<([a-z0-9-]+)/i.exec(html);
  const ctxTag = first && CONTEXT[first[1].toLowerCase()];
  const ctx = ctxTag ? defaultTreeAdapter.createElement(ctxTag, parse5Html.NS.HTML, []) : undefined;
  const frag = ctx ? parseFragment(ctx, html) : parseFragment(html);
  return serialize(frag.childNodes);
}
function serialize(nodes) {
  let out = "";
  for (const n of nodes) {
    if (n.nodeName === "#text") {
      const text = n.value.replace(/\s+/g, " ").trim();
      if (text) out += text.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    } else if (n.nodeName === "#comment") {
      continue;
    } else if (n.tagName) {
      const attrs = n.attrs
        .filter((a) => !a.name.startsWith("data-astro-"))
        .map((a) => {
          let v = a.value;
          if (a.name === "class") v = v.split(/\s+/).filter(Boolean).sort().join(" ");
          if (a.name === "style")
            v = v
              .split(";")
              .map((x) => x.trim().replace(/\s*:\s*/, ": "))
              .filter(Boolean)
              .join("; ");
          return [a.name, v];
        })
        .sort((a, b) => (a[0] < b[0] ? -1 : 1))
        .map(([k, v]) => (v === "" ? ` ${k}` : ` ${k}="${v.replace(/"/g, "&quot;")}"`))
        .join("");
      const children = n.content ? serialize(n.content.childNodes) : serialize(n.childNodes);
      out += `<${n.tagName}${attrs}>${children}</${n.tagName}>`;
    }
  }
  return out;
}

// ── 取樣 ─────────────────────────────────────────────────

const cases = [];
for (const spec of specs) {
  for (const sample of system.samplesFor(spec)) {
    const slots = { default: SLOT_CONTENT };
    (spec.slots || []).forEach((name) => (slots[name] = `Named ${name}`));
    cases.push({ id: `${spec.name} [${sample.label}]`, spec, props: sample.props, slots });
  }
}

// ── Astro 渲染 ───────────────────────────────────────────

async function renderAstro(dir) {
  const cfg = await getViteConfig({ logLevel: "error" })({ mode: "development", command: "serve" });
  const server = await createServer({
    ...cfg,
    logLevel: "error",
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  const container = await AstroContainer.create();
  const results = new Map();
  try {
    for (const c of cases) {
      try {
        const mod = await server.ssrLoadModule(`/${dir}/${c.spec.name}.astro`);
        const html = await container.renderToString(mod.default, {
          props: { ...c.props, ...system.USER_ATTRS },
          slots: c.slots,
        });
        results.set(c.id, { html });
      } catch (err) {
        results.set(c.id, { error: String(err && err.message ? err.message : err).split("\n")[0] });
      }
    }
  } finally {
    await server.close();
  }
  return results;
}

// ── Blade 渲染 ───────────────────────────────────────────

function renderBlade() {
  const base = resolve(ROOT, `node_modules/.cache/cubby-spec/blade-${process.pid}`);
  rmSync(base, { recursive: true, force: true });
  // 規格互相引用（例如 DatePicker 內的 Calendar）：產生全部規格
  for (const spec of system.specs) {
    const file = resolve(base, "cu", system.bladePath(spec, system.specs));
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, system.emitBlade(spec));
  }
  const casesFile = resolve(ROOT, `node_modules/.cache/cubby-spec/cases-${process.pid}.json`);
  writeFileSync(
    casesFile,
    JSON.stringify(
      cases.map((c) => ({
        id: c.id,
        tag: "cu." + c.spec.blade,
        props: c.props,
        attrs: system.USER_ATTRS,
        slots: c.slots,
      })),
    ),
  );
  const run = spawnSync("php", [resolve(ROOT, "tests/blade-render/render-cases.php"), base, casesFile], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  rmSync(base, { recursive: true, force: true });
  rmSync(casesFile, { force: true });
  if (run.status !== 0) throw new Error("Blade 渲染失敗：\n" + run.stderr + run.stdout);
  return new Map(Object.entries(JSON.parse(run.stdout)));
}

// ── 比對 ─────────────────────────────────────────────────

function exportRef(rev) {
  const dir = resolve(ROOT, `src/components/ui-ref-${process.pid}`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const files = execFileSync("git", ["ls-tree", "--name-only", `${rev}:src/components/ui`], {
    cwd: ROOT,
    encoding: "utf8",
  })
    .split("\n")
    .filter((f) => f.endsWith(".astro"));
  for (const f of files) {
    writeFileSync(resolve(dir, f), execFileSync("git", ["show", `${rev}:src/components/ui/${f}`], { cwd: ROOT }));
  }
  return `src/components/ui-ref-${process.pid}`;
}

const problems = [];
/**
 * @param {{ html?: string, error?: string }} a
 * @param {{ html?: string, error?: string }} b
 * @param {boolean} [againstRef] 與原始 Astro 比對：原始版本在元件自身有 style 的元素上會輸出兩個 style 屬性
 *   （瀏覽器只取第一個，使用者的 style 被忽略），規格產生的版本改為合併；比對時不計入使用者的 style
 */
function compare(label, a, b, id, againstRef = false) {
  if (!a || !b) return problems.push(`${id}：${label} 缺少輸出`);
  if (a.error || b.error) return problems.push(`${id}：${label} 渲染錯誤：${a.error || b.error}`);
  const dropUserStyle = (s) => (againstRef ? s.replace(/; --smoke-style: 1"/g, '"') : s);
  const na = dropUserStyle(normalize(a.html));
  const nb = dropUserStyle(normalize(b.html));
  if (na !== nb) problems.push(`${id}：${label} 不一致\n      ${na}\n      ${nb}`);
  else if (VERBOSE) console.log(`  ✓ ${id}（${label}）`);
}

const astro = await renderAstro("src/components/ui");
let ref = null;
if (REF_GIT) {
  const refDir = exportRef(REF_GIT);
  try {
    ref = await renderAstro(refDir);
  } finally {
    rmSync(resolve(ROOT, refDir), { recursive: true, force: true });
  }
}
const blade = WITH_BLADE ? renderBlade() : null;

for (const c of cases) {
  if (ref) compare(`原始 Astro（${REF_GIT}）↔ 產生的 Astro`, ref.get(c.id), astro.get(c.id), c.id, true);
  if (blade) compare("Astro ↔ Blade", astro.get(c.id), blade.get(c.id), c.id);
}

// 同一 prop 不同值的輸出應不同（分支遺失檢查）
for (const spec of specs) {
  for (const p of spec.props) {
    const ids = cases.filter((c) => c.spec === spec && Object.keys(c.props).length === 1 && p.name in c.props);
    const seen = new Map();
    for (const c of ids) {
      const out = astro.get(c.id);
      if (!out || out.error) continue;
      const key = normalize(out.html);
      if (seen.has(key)) problems.push(`${c.id}：與 ${seen.get(key)} 輸出相同（prop 的值沒有影響輸出）`);
      else seen.set(key, c.id);
    }
  }
}

// 按鈕 / 連結要有無障礙名稱：aria-label、aria-labelledby、title，或 aria-hidden 以外的文字。
// 純圖示的按鈕沒有名稱時，螢幕閱讀器只會念出「按鈕」。
// KNOWN_UNNAMED 是已知缺口（TODO.md），修好後移除；清單內的元件已有名稱時也會報錯，避免清單過期。
const KNOWN_UNNAMED = new Set(["NumberInput", "TransferListActions"]);
const attrOf = (n, name) => (n.attrs || []).find((a) => a.name === name)?.value ?? null;
const childrenOf = (n) => (n.content ? n.content.childNodes : n.childNodes || []);
const visibleText = (n) =>
  n.nodeName === "#text" ? n.value : attrOf(n, "aria-hidden") === "true" ? "" : childrenOf(n).map(visibleText).join("");
function unnamedControls(node, out = []) {
  const isControl = node.tagName === "button" || (node.tagName === "a" && attrOf(node, "href") !== null);
  if (
    isControl &&
    !attrOf(node, "aria-label") &&
    !attrOf(node, "aria-labelledby") &&
    !attrOf(node, "title") &&
    !visibleText(node).trim()
  )
    out.push(`<${node.tagName} class="${attrOf(node, "class") || ""}">`);
  childrenOf(node).forEach((child) => unnamedControls(child, out));
  return out;
}
const unnamedSpecs = new Set();
for (const c of cases) {
  const out = astro.get(c.id);
  if (!out || out.error) continue;
  const found = unnamedControls(parseFragment(out.html));
  if (!found.length) continue;
  unnamedSpecs.add(c.spec.name);
  if (!KNOWN_UNNAMED.has(c.spec.name)) problems.push(`${c.id}：按鈕 / 連結沒有無障礙名稱 ${found.join(" ")}`);
}
for (const spec of specs) {
  if (KNOWN_UNNAMED.has(spec.name) && !unnamedSpecs.has(spec.name))
    problems.push(`${spec.name}：按鈕都已有無障礙名稱，請從 scripts/spec/parity.mjs 的 KNOWN_UNNAMED 移除`);
}

if (problems.length) {
  console.error(`✗ 規格等價比對：${problems.length} 個問題\n`);
  problems.slice(0, 40).forEach((p) => console.error("  • " + p));
  if (problems.length > 40) console.error(`  …另有 ${problems.length - 40} 個`);
  process.exit(1);
}
console.log(
  `✓ 規格等價比對：${specs.length} 個元件 / ${cases.length} 個取樣` +
    (ref ? `，產生的 Astro 與 ${REF_GIT} 相同` : "") +
    (blade ? "，Astro 與 Blade 輸出一致" : ""),
);
