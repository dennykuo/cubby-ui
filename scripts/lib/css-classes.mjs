/**
 * 元件 CSS 定義的全部 `cu-*` class（src/styles/components/*.css，忽略註解）。
 * api-snapshot（公開介面快照）與 meta:build（文件引用的 class 必須存在）共用。
 */
import { readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const DIR = resolve(ROOT, "src/styles/components");

/** @returns {string[]} 排序、去重的 class 名稱（`cu-foo\/50` 這類跳脫還原為 `cu-foo/50`） */
export function componentCssClasses() {
  const out = new Set();
  for (const f of readdirSync(DIR)) {
    const css = readFileSync(resolve(DIR, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const m of css.matchAll(/\.(cu-[a-z0-9-]+(?:\\\/[0-9]+)?)/g)) out.add(m[1].replace("\\/", "/"));
  }
  return [...out].sort();
}
