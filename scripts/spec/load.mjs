/**
 * 以 esbuild 打包 src/spec/entry.ts（元件規格 + emitters）並載入。
 * 規格是 TSX（classic JSX，factory 為 runtime.ts 的 h / Fragment），只在建置期執行。
 */
import { mkdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

export async function loadSpecSystem() {
  // 依程序區分，平行執行時不互相覆寫
  const outfile = resolve(ROOT, `node_modules/.cache/cubby-spec/bundle-${process.pid}.mjs`);
  mkdirSync(dirname(outfile), { recursive: true });
  await build({
    entryPoints: [resolve(ROOT, "src/spec/entry.ts")],
    outfile,
    bundle: true,
    platform: "node",
    format: "esm",
    jsx: "transform",
    jsxFactory: "h",
    jsxFragment: "Fragment",
    alias: { "@": resolve(ROOT, "src") },
    logLevel: "warning",
  });
  const mod = await import(pathToFileURL(outfile).href);
  rmSync(outfile, { force: true });
  return mod;
}
