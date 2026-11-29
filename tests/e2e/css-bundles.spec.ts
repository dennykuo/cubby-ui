import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { test, expect, type Page } from "@playwright/test";
import { categories, unwrapColorMixFallbacks } from "../../scripts/build-css.mjs";
import { readMeta } from "../../scripts/meta/build.mjs";
import { fixtureUrl } from "./helpers";

/**
 * NPM 套件的 CSS 產物（scripts/build-css.mjs）：
 * - base.css + 各分類 CSS 的樣式與完整的 cubby-ui.css 相同
 * - Tailwind 半透明修飾的 color-mix fallback 展開正確
 * - Tailwind 原始碼入口（dist/tailwind/index.css）可由使用者的 Tailwind 編譯，並以 @theme 覆寫 token
 */
const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)), "../..");
const dist = (p: string) => pathToFileURL(resolve(ROOT, "dist/core", p)).href;
const CATEGORIES = categories().map((c) => c.slug);
const PROPS = [
  "display",
  "position",
  "color",
  "background-color",
  "background-image",
  "border-top-color",
  "border-top-width",
  "border-top-left-radius",
  "box-shadow",
  "padding-top",
  "padding-left",
  "margin-top",
  "margin-left",
  "font-size",
  "font-weight",
  "line-height",
  "opacity",
  "transform",
  "outline-style",
  "gap",
  "flex-direction",
  "width",
  "height",
  "inset-inline-start",
  "top",
  "z-index",
  "visibility",
  "cursor",
  "fill",
  "stroke",
];

async function computed(page: Page, hrefs: string[], dark: boolean) {
  return page.evaluate(
    async ({ hrefs, PROPS, dark }) => {
      // 換樣式表時，若「移除舊表 → 新表套用」之間沒有經過 style recalc，animation-name 前後相同，
      // CSS 動畫不會重新開始：頁面載入時已播完的有限次動畫（浮層的 cu-float-in）不在 getAnimations() 裡，
      // 量到結束值；有 recalc 則重新開始、量到起點。是否 recalc 取決於時機，兩次量測會不一致。
      // 因此先以 animation-name: none 取消所有 CSS 動畫（getAnimations() 會 flush 樣式），換完樣式表再一起解除，
      // 讓每個 CSS 動畫都在同一次 flush 重新建立，固定在起點比對（keyframes 的起點值也一併比對到）
      const freeze = document.head.appendChild(document.createElement("style"));
      freeze.textContent = "*, ::before, ::after { animation-name: none !important; }";
      document.getAnimations();
      document.querySelectorAll('link[rel="stylesheet"]').forEach((l) => l.remove());
      await Promise.all(
        hrefs.map(
          (href) =>
            new Promise((done) => {
              const link = Object.assign(document.createElement("link"), {
                rel: "stylesheet",
                href,
                onload: done,
                onerror: done,
              });
              document.head.appendChild(link);
            }),
        ),
      );
      document.documentElement.classList.toggle("dark", dark);
      freeze.remove();
      // 換樣式表觸發的轉場直接跳到結束值；動畫（含無限循環的 Skeleton、Spinner）固定在起點
      document.getAnimations().forEach((a) => {
        if (a instanceof CSSTransition) a.finish();
        else {
          a.pause();
          a.currentTime = 0;
        }
      });
      return Array.from(document.querySelectorAll("body *"), (el) => {
        const cs = getComputedStyle(el);
        return PROPS.map((p) => cs.getPropertyValue(p)).join("|");
      });
    },
    { hrefs, PROPS, dark },
  );
}

test.describe("CSS 產物", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "產物比對與瀏覽器無關，只在 Chromium 執行");

  for (const fixture of ["forced-colors", "overlays", "code-block", "date-picker", "multi-select", "header"]) {
    for (const dark of [false, true]) {
      test(`base.css + 分類 CSS 與完整 cubby-ui.css 樣式相同（${fixture}${dark ? "，暗色" : ""}）`, async ({
        page,
      }) => {
        await page.goto(fixtureUrl(fixture));
        const full = await computed(page, [dist("cubby-ui.css")], dark);
        const split = await computed(
          page,
          [dist("css/base.css"), ...CATEGORIES.map((c) => dist(`css/${c}.css`))],
          dark,
        );
        expect(split).toEqual(full);
      });
    }
  }

  // 上面的比對一次載入全部分類包，抓不到「只載入某一包」時缺的樣式；以下兩支確認每個分類包只搭配 base.css 就能使用

  test("分類包只搭配 base.css 就能使用：用到的 @keyframes 定義在 base.css 或同一個分類包", () => {
    const read = (p: string) => readFileSync(resolve(ROOT, "dist/core", p), "utf8");
    const defined = (css: string) => new Set(Array.from(css.matchAll(/@keyframes\s+([\w-]+)/g), (m) => m[1]));
    const all = defined(read("cubby-ui.css"));
    const base = defined(read("css/base.css"));
    const problems = new Set<string>();
    for (const c of CATEGORIES) {
      const css = read(`css/${c}.css`);
      const own = defined(css);
      for (const m of css.matchAll(/animation(?:-name)?\s*:([^;}]+)/g)) {
        for (const name of m[1].split(/[\s,()]+/)) {
          if (all.has(name) && !own.has(name) && !base.has(name)) problems.add(`${c}.css 用到 ${name}`);
        }
      }
    }
    expect([...problems]).toEqual([]);
  });

  test("元件樣式放在元件所屬的分類包：每個選擇器至少含一個該分類元件的 class（依 src/components/meta）", () => {
    // 例如 Menubar（navigation）的項目樣式寫在 dropdown.css（overlay），只載入 navigation 時項目就沒有樣式。
    // 情境樣式（.cu-data-table .cu-checkbox）含自己分類的 class，不算；meta 沒列的 class 不判斷
    const kebab = (s: string) => s.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
    const owners = new Map<string, Set<string>>();
    const collect = (v: unknown, category: string): void => {
      if (typeof v === "string") {
        for (const k of v.split(/\s+/))
          if (k.startsWith("cu-")) (owners.get(k) ?? owners.set(k, new Set()).get(k)!).add(category);
      } else if (v && typeof v === "object") Object.values(v).forEach((x) => collect(x, category));
    };
    for (const { data } of readMeta().values()) collect(data.cssClasses, kebab(data.category));
    const problems = new Set<string>();
    for (const { slug, imports } of categories()) {
      for (const file of imports) {
        const css = readFileSync(resolve(ROOT, "src/styles/components", file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
        for (const m of css.matchAll(/([^{};]+)\{/g)) {
          if (m[1].trim().startsWith("@")) continue;
          for (const part of m[1].split(",")) {
            const known = Array.from(part.matchAll(/\.(cu-[a-z0-9-]+)/g), (x) => x[1]).filter((k) => owners.has(k));
            if (known.length && !known.some((k) => owners.get(k)!.has(slug))) {
              problems.add(`${file}（${slug}）：${part.trim()}（屬於 ${[...owners.get(known[0])!].join(" / ")}）`);
            }
          }
        }
      }
    }
    expect([...problems]).toEqual([]);
  });

  test("color-mix fallback 展開：以 @supports 內引用 token 的宣告取代 fallback，含規則的 @supports 保留", () => {
    const input = [
      ".a {",
      "  color: red;",
      "  background-color: color-mix(in srgb, hsl(221 83% 53%) 8%, transparent);",
      "  @supports (color: color-mix(in lab, red, red)) {",
      "    background-color: color-mix(in oklab, var(--color-primary) 8%, transparent);",
      "  }",
      "  font-weight: 500;",
      "}",
      "@supports (color: color-mix(in lab, red, red)) {",
      "  .b { color: blue; }",
      "}",
    ].join("\n");
    expect(unwrapColorMixFallbacks(input)).toBe(
      [
        ".a {",
        "  color: red;",
        "  background-color: color-mix(in oklab, var(--color-primary) 8%, transparent);",
        "  font-weight: 500;",
        "}",
        "@supports (color: color-mix(in lab, red, red)) {",
        "  .b { color: blue; }",
        "}",
      ].join("\n"),
    );
    // 實際產物不再含宣告型的 fallback @supports
    expect(readFileSync(resolve(ROOT, "dist/core/cubby-ui.css"), "utf8")).not.toMatch(
      /@supports \(color: color-mix\(in lab, red, red\)\) \{\s*[\w-]+:/,
    );
  });

  test("Tailwind 原始碼入口：可編譯、@theme 覆寫 token、元件 class 存在", () => {
    // 放在專案內，讓 @import "tailwindcss" 解析得到 node_modules
    const dir = mkdtempSync(join(ROOT, "node_modules/.cache/cubby-tw-"));
    try {
      const entry = join(dir, "app.css");
      writeFileSync(
        entry,
        `@import "tailwindcss";\n@import "${resolve(ROOT, "dist/tailwind/index.css")}";\n@theme {\n  --color-primary: rgb(1 2 3);\n}\n`,
      );
      const out = join(dir, "out.css");
      execFileSync(resolve(ROOT, "node_modules/.bin/tailwindcss"), ["-i", entry, "-o", out], {
        cwd: dir,
        stdio: "pipe",
      });
      const css = readFileSync(out, "utf8");
      expect(css).toContain(".cu-button {");
      expect(css).toContain(".cu-dropdown-content {");
      expect(css).toMatch(/--color-primary: rgb\(1 2 3\)/);
      expect(css).toContain("prefers-reduced-motion");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
