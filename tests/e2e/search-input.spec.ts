import { test, expect, type Page } from "@playwright/test";
import { openFixture } from "./helpers";

declare const CubbyUI: any;

/**
 * Search Input 清除按鈕（data-cu-search-clear）
 * ---------------------------------------------------------------------------
 * Astro / Blade 的 clearable 會輸出帶 data-cu-search-clear 的按鈕；清除行為由 cubby-ui.js 提供。
 * 按鈕的顯隱維持 CSS 決定（輸入框顯示 placeholder 時隱藏），JS 只負責清除。
 */

type InputRecord = { id: string; value: string; bubbles: boolean };

const inputs = (page: Page): Promise<InputRecord[]> => page.evaluate(() => (window as any).__inputs);
const resetInputs = (page: Page) => page.evaluate(() => ((window as any).__inputs = []));

/** 按鈕能否以 focus() 取得焦點、在按鈕中心點擊是否會點到它（看不見的按鈕兩者都不該成立） */
const reachable = (page: Page, id: string) =>
  page.locator(`#${id}`).evaluate((btn: HTMLElement) => {
    const r = btn.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    btn.focus();
    return { focusable: document.activeElement === btn, clickable: !!hit && btn.contains(hit) };
  });

test.describe("Search Input 清除按鈕", () => {
  test.beforeEach(async ({ page }) => {
    await openFixture(page, "search-input");
  });

  test("點擊後清空輸入框、焦點回到輸入框，並派發一次冒泡的 input 事件", async ({ page }) => {
    const field = page.locator("#field");
    await field.fill("button");
    await resetInputs(page);

    await page.locator("#clear").click();

    await expect(field).toHaveValue("");
    await expect(field).toBeFocused();
    expect(await inputs(page)).toEqual([{ id: "field", value: "", bubbles: true }]);
    expect(await page.evaluate(() => (window as any).__submitted)).toBeUndefined();
  });

  test("輸入框為空時隱藏、有值時顯示，清除後再隱藏（由 CSS :placeholder-shown 決定）", async ({ page }) => {
    const field = page.locator("#field");
    const clear = page.locator("#clear");
    await expect(clear).toHaveCSS("opacity", "0");
    await expect(clear).toBeHidden();

    await field.fill("button");
    await expect(clear).toHaveCSS("opacity", "1");
    await expect(clear).toBeVisible();

    await clear.click();
    await expect(clear).toHaveCSS("opacity", "0");
    await expect(clear).toBeHidden();
  });

  test("隱藏時不能聚焦也點不到（不留在 Tab 順序裡），有值時才能操作", async ({ page }) => {
    const hidden = { focusable: false, clickable: false };
    await expect.poll(() => reachable(page, "clear")).toEqual(hidden);

    await page.locator("#field").fill("button");
    await expect.poll(() => reachable(page, "clear")).toEqual({ focusable: true, clickable: true });

    // 清除後淡出（150ms）結束即恢復隱藏
    await page.locator("#clear").click();
    await expect.poll(() => reachable(page, "clear")).toEqual(hidden);
  });

  test("停用或唯讀的輸入框不會被清除，也不派發 input 事件", async ({ page }) => {
    await page.locator("#disabled-clear").click();
    await page.locator("#readonly-clear").click();

    await expect(page.locator("#disabled-field")).toHaveValue("keep");
    await expect(page.locator("#readonly-field")).toHaveValue("keep");
    expect(await inputs(page)).toEqual([]);
  });

  test("動態加入的清除按鈕在 init() 後生效，重複 init() 不會重複綁定", async ({ page }) => {
    await page.evaluate(() => {
      document.body.insertAdjacentHTML(
        "beforeend",
        `<div class="cu-input-search">
          <input id="late-field" class="cu-input-search-field" type="search" placeholder="Search..." aria-label="Late search" />
          <button id="late-clear" type="button" class="cu-input-search-clear" data-cu-search-clear aria-label="Clear search">×</button>
        </div>`,
      );
      CubbyUI.init();
      CubbyUI.init();
    });
    const field = page.locator("#late-field");
    await field.fill("late");
    await resetInputs(page);

    await page.locator("#late-clear").click();

    await expect(field).toHaveValue("");
    await expect(field).toBeFocused();
    expect(await inputs(page)).toEqual([{ id: "late-field", value: "", bubbles: true }]);
  });
});
