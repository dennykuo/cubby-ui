import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { test, expect, type Page } from "@playwright/test";
import { openFixture } from "./helpers";

declare const CubbyUI: any;

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)), "../..");

/** 收集 document 上的 cu:* 事件（依派發順序） */
async function recordEvents(page: Page, names: string[]) {
  await page.evaluate((list) => {
    (window as any).__events = [];
    list.forEach((name) =>
      document.addEventListener(name, (e: Event) =>
        (window as any).__events.push({
          type: e.type,
          id: (e.target as Element).id,
          detail: (e as CustomEvent).detail,
        }),
      ),
    );
  }, names);
}
const events = (page: Page) =>
  page.evaluate(() => (window as any).__events as { type: string; id: string; detail: any }[]);

test.describe("核心：元件定義、實例 API、事件", () => {
  test.beforeEach(async ({ page }) => {
    await openFixture(page, "core");
  });

  test("CubbyUI.get(el) 取得實例，open() / close() 派發可冒泡的 cu:<元件>:open / close", async ({ page }) => {
    await recordEvents(page, ["cu:dropdown:open", "cu:dropdown:close"]);
    await page.evaluate(() => CubbyUI.get(document.getElementById("dd")).open());
    await expect(page.locator("#dd [data-cu-dropdown-content]")).toBeVisible();
    await expect(page.locator("#dd-trigger")).toHaveAttribute("aria-expanded", "true");
    expect(await page.evaluate(() => CubbyUI.get(document.getElementById("dd"), "dropdown").isOpen())).toBe(true);
    await page.click("#outside");
    await expect(page.locator("#dd [data-cu-dropdown-content]")).toBeHidden();
    expect((await events(page)).map((e) => `${e.type}#${e.id}`)).toEqual([
      "cu:dropdown:open#dd",
      "cu:dropdown:close#dd",
    ]);
  });

  test("Dialog：trigger 開啟與關閉派發 cu:dialog:open / close；實例 open() 也可開啟", async ({ page }) => {
    await recordEvents(page, ["cu:dialog:open", "cu:dialog:close"]);
    await page.click("#dialog-trigger");
    await expect(page.locator("#dlg")).toHaveAttribute("open", "");
    await page.click("#dlg-close");
    await expect(page.locator("#dlg")).not.toHaveAttribute("open");
    // 原生 <dialog> 的 close 事件是非同步派發，等它到齊再重新開啟
    await expect.poll(async () => (await events(page)).length).toBe(2);
    await page.evaluate(() => CubbyUI.get(document.getElementById("dlg")).open());
    await expect(page.locator("#dlg")).toHaveAttribute("open", "");
    expect((await events(page)).map((e) => e.type)).toEqual(["cu:dialog:open", "cu:dialog:close", "cu:dialog:open"]);
  });

  test("Tabs：切換時派發 cu:tabs:change；select() 以 value 選取", async ({ page }) => {
    await recordEvents(page, ["cu:tabs:change"]);
    await page.getByRole("tab", { name: "Two" }).click();
    await page.evaluate(() => CubbyUI.get(document.getElementById("tabs")).select("one"));
    await expect(page.getByRole("tab", { name: "One" })).toHaveAttribute("aria-selected", "true");
    expect((await events(page)).map((e) => e.detail.value)).toEqual(["two", "one"]);
  });

  test("Multi Select：派發 cu:multi-select:change，過渡期同時派發舊名稱 cu:multiselect:change", async ({ page }) => {
    await recordEvents(page, ["cu:multi-select:change", "cu:multiselect:change"]);
    await page.click("#ms-trigger");
    await page.getByText("React", { exact: true }).click();
    expect(await events(page)).toEqual([
      { type: "cu:multi-select:change", id: "ms", detail: { selected: ["react"] } },
      { type: "cu:multiselect:change", id: "ms", detail: { selected: ["react"] } },
    ]);
  });

  test("register()：以 defineComponent 自訂元件，與內建元件同樣由 init() / observe() 初始化", async ({ page }) => {
    await page.evaluate(() => {
      CubbyUI.register(
        CubbyUI.defineComponent({
          name: "greeting",
          selector: "[data-greeting]",
          setup(el: HTMLElement, ctx: any) {
            el.textContent = "Hello";
            ctx.on("keydown", (e: KeyboardEvent) => {
              if (e.key === "Escape") el.textContent = "Bye";
            });
            return { name: () => "greeting" };
          },
        }),
      );
      document.getElementById("host")!.innerHTML = '<span id="g" data-greeting></span>';
      CubbyUI.init();
    });
    await expect(page.locator("#g")).toHaveText("Hello");
    await page.keyboard.press("Escape");
    await expect(page.locator("#g")).toHaveText("Bye");
    expect(await page.evaluate(() => CubbyUI.get(document.getElementById("g"), "greeting").name())).toBe("greeting");
  });
});

test.describe("核心：observe() 自動初始化與清理", () => {
  test.beforeEach(async ({ page }) => {
    await openFixture(page, "core");
  });

  test("observe() 後動態插入的元件自動初始化，不需呼叫 init()", async ({ page }) => {
    await page.evaluate(() => {
      CubbyUI.observe();
      document.getElementById("host")!.innerHTML = `
        <div id="dd2" class="cu-dropdown" data-cu-dropdown>
          <button id="dd2-trigger" class="cu-button" data-cu-dropdown-trigger>More</button>
          <div class="cu-dropdown-content" data-cu-dropdown-content hidden><button class="cu-dropdown-item">A</button></div>
        </div>`;
    });
    await page.click("#dd2-trigger");
    await expect(page.locator("#dd2 [data-cu-dropdown-content]")).toBeVisible();
    await expect(page.locator("#dd2-trigger")).toHaveAttribute("aria-haspopup", "menu");
    await page.click("#outside");
    await expect(page.locator("#dd2 [data-cu-dropdown-content]")).toBeHidden();
  });

  test("observe() 後移除的元件停止追蹤：Countdown 計時器停止（suspend）", async ({ page }) => {
    await page.clock.install();
    await page.reload();
    await page.waitForFunction(() => typeof (window as any).CubbyUI !== "undefined");
    await page.clock.pauseAt(Date.now() + 1_000);
    await page.evaluate(() => {
      CubbyUI.observe();
      const target = new Date(Date.now() + 60_000).toISOString();
      document.getElementById("host")!.innerHTML =
        `<div id="cd" data-cu-countdown data-cu-countdown-target="${target}"><span data-cu-countdown-seconds></span></div>`;
    });
    await page.clock.runFor(1_100);
    const seconds = page.locator("#cd [data-cu-countdown-seconds]");
    await expect(seconds).not.toBeEmpty();
    // 移除元素（observe 於 microtask 停止追蹤）後推進時間：脫離文件的元素不再被更新
    const detached = await page.evaluate(async () => {
      const el = document.getElementById("cd")!;
      el.remove();
      (window as any).__cd = el;
      await Promise.resolve();
      return el.querySelector("[data-cu-countdown-seconds]")!.textContent;
    });
    await page.clock.runFor(5_000);
    expect(
      await page.evaluate(() => (window as any).__cd.querySelector("[data-cu-countdown-seconds]").textContent),
    ).toBe(detached);
  });

  test("<html data-cu-observe> 於載入時自動啟用 observe()", async ({ page }) => {
    await page.evaluate(() => document.documentElement.setAttribute("data-cu-observe", ""));
    // 重新執行全量入口（模擬帶屬性的頁面載入）
    await page.addScriptTag({ path: resolve(ROOT, "dist/core/cubby-ui.js") });
    await page.evaluate(() => {
      document.getElementById("host")!.innerHTML =
        '<div id="dd3" class="cu-dropdown" data-cu-dropdown><button id="dd3-trigger" data-cu-dropdown-trigger>X</button><div data-cu-dropdown-content hidden>Y</div></div>';
    });
    await page.click("#dd3-trigger");
    await expect(page.locator("#dd3 [data-cu-dropdown-content]")).toBeVisible();
  });
});

test.describe("ESM 按需引入（dist/esm/）", () => {
  test("core + 單一元件：不自動初始化，register() + init() 後運作，未登記的元件不初始化", async ({ page }) => {
    // file:// 無法載入 module script，以虛擬來源提供 dist/ 與 fixture
    await page.route("http://cubby.test/**", (route) => {
      const path = new URL(route.request().url()).pathname;
      const file = resolve(ROOT, "." + path);
      const type = path.endsWith(".js") ? "text/javascript" : path.endsWith(".css") ? "text/css" : "text/html";
      route.fulfill({ body: readFileSync(file), contentType: type });
    });
    await page.route("http://cubby.test/esm-page", (route) =>
      route.fulfill({
        contentType: "text/html",
        body: `<!doctype html><html><head><link rel="stylesheet" href="/dist/core/cubby-ui.css"></head><body>
          <div id="dd" data-cu-dropdown><button id="t" data-cu-dropdown-trigger>T</button><div data-cu-dropdown-content hidden>C</div></div>
          <div id="tabs" data-cu-tabs><div class="cu-tabs-list"><button data-cu-tabs-trigger="a">A</button></div></div>
          <script type="module">
            import { register, init, get } from "/dist/esm/core.js";
            import dropdown from "/dist/esm/components/dropdown.js";
            window.__beforeInit = get(document.getElementById("dd"));
            register(dropdown);
            init();
            window.__ready = true;
          </script></body></html>`,
      }),
    );
    await page.goto("http://cubby.test/esm-page");
    await page.waitForFunction(() => (window as any).__ready === true);
    expect(await page.evaluate(() => (window as any).__beforeInit)).toBeNull();
    expect(await page.evaluate(() => typeof (window as any).CubbyUI)).toBe("undefined");
    await page.click("#t");
    await expect(page.locator("#dd [data-cu-dropdown-content]")).toBeVisible();
    // Tabs 沒有登記：不會加上 role
    await expect(page.locator("[data-cu-tabs-trigger]")).not.toHaveAttribute("role", "tab");
  });
});
