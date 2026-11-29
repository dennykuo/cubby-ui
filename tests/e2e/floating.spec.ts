import { test, expect, type Locator } from "@playwright/test";
import { openFixture, pressTab } from "./helpers";

/**
 * 浮層（Popover API top layer + 定位）：不被 overflow 容器裁切、空間不足時翻轉、超出視窗時位移貼齊。
 */

/** 面板各邊與中心都命中面板本身（沒有被裁切或被其他元素蓋住），且完整在視窗內 */
async function expectFullyVisible(panel: Locator) {
  await expect(panel).toBeVisible();
  // 等開啟動畫（cu-float-in 的 transform）結束再量
  await panel.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  const result = await panel.evaluate((el) => {
    const r = el.getBoundingClientRect();
    // 各邊中點（往內 4px）與中心：避開 rounded-xl 圓角外的透明區域
    const cx = (r.left + r.right) / 2;
    const cy = (r.top + r.bottom) / 2;
    const pts = [
      [cx, r.top + 4],
      [cx, r.bottom - 4],
      [r.left + 4, cy],
      [r.right - 4, cy],
      [cx, cy],
    ];
    const hits = pts.every(([x, y]) => {
      const hit = document.elementFromPoint(x, y);
      return !!hit && (hit === el || el.contains(hit));
    });
    const inside =
      r.left >= 0 && r.top >= 0 && r.right <= document.documentElement.clientWidth && r.bottom <= innerHeight;
    return { hits, inside, inTopLayer: el.matches(":popover-open") };
  });
  expect(result).toEqual({ hits: true, inside: true, inTopLayer: true });
}

test.describe("浮層定位", () => {
  test.beforeEach(async ({ page }) => {
    await openFixture(page, "floating");
  });

  test("表格容器（overflow）內的 Dropdown 不被裁切，位於 trigger 下方", async ({ page }) => {
    await page.locator("#dd-table [data-cu-dropdown-trigger]").click();
    const panel = page.locator("#dd-table [data-cu-dropdown-content]");
    await expectFullyVisible(panel);
    const [t, p] = await Promise.all([
      page.locator("#dd-table [data-cu-dropdown-trigger]").boundingBox(),
      panel.boundingBox(),
    ]);
    expect(p!.y).toBeGreaterThanOrEqual(t!.y + t!.height);
    await expect(panel).toHaveAttribute("data-cu-side", "bottom");
  });

  test("可捲動 Dialog 內的 Combobox 清單不被裁切，寬度等於 trigger", async ({ page }) => {
    await page.click("#dlg-trigger");
    await page.locator("#cb [data-cu-combobox-trigger]").click();
    const panel = page.locator("#cb [data-cu-combobox-content]");
    await expectFullyVisible(panel);
    const [t, p] = await Promise.all([
      page.locator("#cb [data-cu-combobox-trigger]").boundingBox(),
      panel.boundingBox(),
    ]);
    expect(Math.abs(p!.width - t!.width)).toBeLessThan(1);
    // Dialog 內點選項目仍正常運作
    await page.getByText("Svelte", { exact: true }).click();
    await expect(page.locator("#cb [data-cu-combobox-value]")).toHaveText("Svelte");
    await expect(page.locator("#dlg")).toHaveAttribute("open", "");
  });

  test("視窗底部的 Popover 翻到 trigger 上方", async ({ page }) => {
    await page.locator("#pop-bottom [data-cu-popover-trigger]").click();
    const panel = page.locator("#pop-bottom [data-cu-popover-content]");
    await expectFullyVisible(panel);
    await expect(panel).toHaveAttribute("data-cu-side", "top");
    const [t, p] = await Promise.all([
      page.locator("#pop-bottom [data-cu-popover-trigger]").boundingBox(),
      panel.boundingBox(),
    ]);
    expect(p!.y + p!.height).toBeLessThanOrEqual(t!.y);
  });

  test("視窗右緣的 Dropdown 位移貼齊視窗，不超出畫面", async ({ page }) => {
    await page.locator("#dd-right [data-cu-dropdown-trigger]").click();
    await expectFullyVisible(page.locator("#dd-right [data-cu-dropdown-content]"));
  });

  test("捲動頁面時面板跟著 trigger 重新定位", async ({ page }) => {
    await page.locator("#dd-table [data-cu-dropdown-trigger]").click();
    const panel = page.locator("#dd-table [data-cu-dropdown-content]");
    await expectFullyVisible(panel);
    const before = (await panel.boundingBox())!.y;
    await page.mouse.wheel(0, 20);
    await expect.poll(async () => Math.round((await panel.boundingBox())!.y)).toBe(Math.round(before - 20));
  });

  test("trigger 尺寸改變時面板跟著重新定位", async ({ page }) => {
    // 例如 Multi Select 選取標籤換行使外框變高：面板不能停在原位蓋住 trigger
    const trigger = page.locator("#dd-table [data-cu-dropdown-trigger]");
    const panel = page.locator("#dd-table [data-cu-dropdown-content]");
    await trigger.click();
    await expectFullyVisible(panel);
    await trigger.evaluate((el) => (el.style.height = "48px"));
    await expect
      .poll(async () => {
        const [t, p] = await Promise.all([trigger.boundingBox(), panel.boundingBox()]);
        return Math.round(p!.y - (t!.y + t!.height));
      })
      .toBe(4);
  });

  test("翻到上方的面板內容變少時仍貼齊 trigger", async ({ page }) => {
    // 例如 Combobox 在視窗底部翻到上方後篩選：清單變矮，底緣不能離開 trigger
    const trigger = page.locator("#pop-bottom [data-cu-popover-trigger]");
    const panel = page.locator("#pop-bottom [data-cu-popover-content]");
    await trigger.click();
    await expectFullyVisible(panel);
    await expect(panel).toHaveAttribute("data-cu-side", "top");
    await panel.evaluate((el) => (el.textContent = "Short"));
    await expect
      .poll(async () => {
        const [t, p] = await Promise.all([trigger.boundingBox(), panel.boundingBox()]);
        return Math.round(t!.y - (p!.y + p!.height));
      })
      .toBe(8);
  });
});

test.describe("Hover Card", () => {
  test.beforeEach(async ({ page }) => {
    await openFixture(page, "floating");
  });

  test("JS 模式：滑鼠移入延遲後開啟、不被 overflow 裁切，移開後關閉", async ({ page }) => {
    const card = page.locator("#hc .cu-hover-card-content");
    await page.hover("#hc-trigger");
    await expect(card).toHaveAttribute("data-cu-open", "");
    await expectFullyVisible(card);
    await page.mouse.move(600, 600);
    await expect(card).not.toHaveAttribute("data-cu-open", "");
    await expect(card).toBeHidden();
  });

  test("JS 模式：鍵盤焦點開啟，Escape 與失焦關閉", async ({ page }) => {
    const card = page.locator("#hc .cu-hover-card-content");
    await page.locator("#hc-trigger").focus();
    await expect(card).toHaveAttribute("data-cu-open", "");
    await page.keyboard.press("Escape");
    await expect(card).toBeHidden();
    await page.locator("#hc-trigger").blur();
    await page.locator("#hc-trigger").focus();
    await expect(card).toBeVisible();
    await pressTab(page);
    await expect(card).toBeHidden();
  });

  test("純 CSS 模式：鍵盤焦點進入時顯示（:focus-within）", async ({ page }) => {
    const card = page.locator("#hc-css .cu-hover-card-content");
    await expect(card).toBeHidden();
    await page.locator("#hc-css-trigger").focus();
    await expect(card).toBeVisible();
  });
});
