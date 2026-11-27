#!/usr/bin/env node
/**
 * 由元件規格（src/components/spec/）產生各目標：
 *
 *   node scripts/spec/build.mjs --astro            產生 src/components/ui/<Name>.astro（提交進版控，文檔站使用）
 *   node scripts/spec/build.mjs --blade [dir]      產生 Blade 匿名元件與 AI 文件 README.md / components.json
 *                                                  （預設 dist/laravel/components/cu）
 *   node scripts/spec/build.mjs --check            檢查 src/components/ui/ 與規格產生的結果一致（CI）
 *   --only Button,Select                           只處理指定元件
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, relative, resolve } from "node:path";
import { ROOT, loadSpecSystem } from "./load.mjs";

const require = createRequire(import.meta.url);
const { buildComponentTree, generateBladeReadme, generateBladeManifest } = require("../blade/generate-ai-docs.cjs");

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const value = (name) => {
  const i = args.indexOf(name);
  return i !== -1 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : null;
};

const system = await loadSpecSystem();
const only = value("--only") ? new Set(value("--only").split(",")) : null;
const specs = system.specs.filter((s) => !only || only.has(s.name));

/** 產生每個元件的 Astro 原始碼 */
export function astroOutputs() {
  return specs.map((spec) => ({
    spec,
    file: resolve(ROOT, "src/components/ui", spec.name + ".astro"),
    code: system.emitAstro(spec),
  }));
}

const camel = (name) => name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const kebabCase = (name) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();

/** generate-ai-docs.cjs 的輸入：card.header → 子元件（dir card、file header），其餘為獨立 / 根元件 */
function bladeMetadata(spec, outputPath) {
  const segments = spec.blade.split(".");
  const isChild = segments.length > 1;
  const parsedProps = {};
  const propValues = {};
  for (const p of spec.props) {
    parsedProps[camel(p.name)] = p.default === undefined ? null : p.default;
    if (p.type === "enum") propValues[camel(p.name)] = p.values;
  }
  return {
    name: spec.name,
    kebab: isChild ? kebabCase(spec.name) : spec.blade,
    outputPath,
    parsedProps,
    propValues,
    compositeMapping: isChild ? { dir: segments[0], file: segments.slice(1).join(".") } : null,
  };
}

let failed = false;

if (flag("--astro")) {
  for (const { file, code } of astroOutputs()) writeFileSync(file, code);
  console.log(`✓ Astro：${specs.length} 個元件 → src/components/ui/`);
}

if (flag("--blade")) {
  const outDir = resolve(ROOT, value("--blade") || "dist/laravel/components/cu");
  // 完整產生時先清空，元件改名或移除後不會殘留舊檔
  if (!only) rmSync(outDir, { recursive: true, force: true });
  const metadata = [];
  for (const spec of specs) {
    const file = resolve(outDir, system.bladePath(spec, system.specs));
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, system.emitBlade(spec));
    metadata.push(bladeMetadata(spec, file));
  }
  console.log(`✓ Blade：${specs.length} 個元件 → ${relative(ROOT, outDir)}/`);
  if (!only) {
    // AI 友善文件：元件清單、props（含 enum 值與預設值）、子元件、data 屬性與範例
    const tree = buildComponentTree(metadata, resolve(ROOT, "components.json"), outDir);
    writeFileSync(resolve(outDir, "README.md"), generateBladeReadme(tree), "utf-8");
    writeFileSync(resolve(outDir, "components.json"), generateBladeManifest(tree), "utf-8");
    console.log("✓ Blade AI 文件：README.md、components.json");
  }
}

if (flag("--check")) {
  const stale = astroOutputs().filter(({ file, code }) => !existsSync(file) || readFileSync(file, "utf8") !== code);
  if (stale.length) {
    failed = true;
    console.error(`✗ 以下 Astro 元件與規格不一致（請執行 npm run spec:build）：`);
    stale.forEach(({ file }) => console.error("  • " + relative(ROOT, file)));
  } else console.log(`✓ src/components/ui/ 的 ${specs.length} 個元件與規格一致`);
}

if (failed) process.exit(1);
