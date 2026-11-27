import { test, expect, type Page } from "@playwright/test";
import { openFixture } from "./helpers";

/**
 * 可捲動 Tabs（`data-cu-tabs-scrollable`）
 * 起始 / 結束按鈕依書寫方向：RTL 時起始按鈕在右側、往起始側（右）捲；`scrollLeft` 在 RTL 由 0 往負值走，
 * 按鈕的顯示狀態以「距離起始側多遠」判斷。
 */
const cases = [
  { id: "ltr", towardEnd: (left: number) => left > 0 },
  { id: "rtl", towardEnd: (left: number) => left < 0 },
] as const;

const scrollLeft = (page: Page, id: string) => page.locator(`#${id} .cu-tabs-list`).evaluate((el) => el.scrollLeft);

for (const { id, towardEnd } of cases) {
  test.describe(`可捲動 Tabs（${id.toUpperCase()}）`, () => {
    test.beforeEach(async ({ page }) => {
      await openFixture(page, "tabs-scroll");
    });

    test("起始按鈕在起始側、結束按鈕在結束側；初始只顯示結束按鈕", async ({ page }) => {
      const root = page.locator(`#${id}`);
      const start = root.locator("[data-cu-tabs-scroll-start]");
      const end = root.locator("[data-cu-tabs-scroll-end]");
      await expect(start).toBeHidden();
      await expect(end).toBeVisible();
      const box = (await root.boundingBox())!;
      const endBox = (await end.boundingBox())!;
      if (id === "ltr") expect(endBox.x + endBox.width).toBeCloseTo(box.x + box.width, 0);
      else expect(endBox.x).toBeCloseTo(box.x, 0);
    });

    test("點結束按鈕往結束側捲動，起始按鈕出現；捲到底後結束按鈕隱藏", async ({ page }) => {
      const root = page.locator(`#${id}`);
      const start = root.locator("[data-cu-tabs-scroll-start]");
      const end = root.locator("[data-cu-tabs-scroll-end]");
      await end.click();
      await expect.poll(async () => towardEnd(await scrollLeft(page, id))).toBe(true);
      await expect(start).toBeVisible();
      const startBox = (await start.boundingBox())!;
      const box = (await root.boundingBox())!;
      if (id === "ltr") expect(startBox.x).toBeCloseTo(box.x, 0);
      else expect(startBox.x + startBox.width).toBeCloseTo(box.x + box.width, 0);

      await page.locator(`#${id} .cu-tabs-list`).evaluate((el) => {
        el.scrollTo({ left: getComputedStyle(el).direction === "rtl" ? -el.scrollWidth : el.scrollWidth });
      });
      await expect(end).toBeHidden();

      await start.click();
      await expect(end).toBeVisible();
    });
  });
}
