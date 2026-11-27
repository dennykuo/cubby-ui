import { test, expect } from "@playwright/test";
import { openFixture, pressTab } from "./helpers";

test.describe("Dropdown", () => {
  test.beforeEach(async ({ page }) => {
    await openFixture(page, "dropdown");
  });

  test("初始 ARIA 狀態與點擊開關", async ({ page }) => {
    const trigger = page.locator("#trigger");
    const content = page.locator("[data-cu-dropdown-content]");

    await expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(content).toBeHidden();
    await expect(content).toHaveAttribute("role", "menu");
    await expect(page.locator(".cu-dropdown-item").first()).toHaveAttribute("role", "menuitem");

    await trigger.click();
    await expect(content).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");

    await trigger.click();
    await expect(content).toBeHidden();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  test("鍵盤導航：方向鍵 / Home / End 循環並略過 disabled 項目", async ({ page }) => {
    await page.click("#trigger");
    const highlighted = page.locator(".cu-dropdown-item-highlight");

    await page.keyboard.press("ArrowDown");
    await expect(highlighted).toHaveText("Edit");
    await page.keyboard.press("ArrowDown");
    await expect(highlighted).toHaveText("Duplicate");
    // Archive 為 disabled，應被略過
    await page.keyboard.press("ArrowDown");
    await expect(highlighted).toHaveText("Delete");
    await page.keyboard.press("ArrowDown");
    await expect(highlighted).toHaveText("Pin");
    // 到底後循環回第一項
    await page.keyboard.press("ArrowDown");
    await expect(highlighted).toHaveText("Edit");
    // 從第一項往上循環到最後一項
    await page.keyboard.press("ArrowUp");
    await expect(highlighted).toHaveText("Pin");

    await page.keyboard.press("Home");
    await expect(highlighted).toHaveText("Edit");
    await page.keyboard.press("End");
    await expect(highlighted).toHaveText("Pin");
    await expect(highlighted).toHaveCount(1);
    // 高亮即焦點（roving focus）
    await expect(highlighted).toBeFocused();
  });

  test("Enter 執行項目後關閉選單，焦點回到 trigger", async ({ page }) => {
    await page.click("#trigger");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect.poll(() => page.evaluate(() => (window as any).__clicked)).toBe("Duplicate");
    await expect(page.locator("[data-cu-dropdown-content]")).toBeHidden();
    await expect(page.locator("#trigger")).toBeFocused();
    await expect(page.locator("#trigger")).toHaveAttribute("aria-expanded", "false");
  });

  test("滑鼠點擊項目同樣執行並關閉；data-cu-menu-keep-open 的項目保留選單", async ({ page }) => {
    await page.click("#trigger");
    await page.getByRole("menuitem", { name: "Pin" }).click();
    await expect.poll(() => page.evaluate(() => (window as any).__clicked.trim())).toBe("Pin");
    await expect(page.locator("[data-cu-dropdown-content]")).toBeVisible();
    await page.getByRole("menuitem", { name: "Edit" }).click();
    await expect(page.locator("[data-cu-dropdown-content]")).toBeHidden();
  });

  test("鍵盤開啟（APG Menu Button）：Enter / Space / ↓ 聚焦第一項，↑ 聚焦最後一項", async ({ page }) => {
    const trigger = page.locator("#trigger");
    const content = page.locator("[data-cu-dropdown-content]");
    await expect(trigger).toHaveAttribute("aria-controls", (await content.getAttribute("id"))!);
    for (const key of ["Enter", " ", "ArrowDown"]) {
      await trigger.focus();
      await page.keyboard.press(key);
      await expect(content).toBeVisible();
      await expect(page.getByRole("menuitem", { name: "Edit" })).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(content).toBeHidden();
      await expect(trigger).toBeFocused();
    }
    await page.keyboard.press("ArrowUp");
    await expect(page.getByRole("menuitem", { name: "Pin" })).toBeFocused();
  });

  test("項目不在 Tab 順序中；Tab 關閉選單；字元 typeahead 跳到對應項目", async ({ page }) => {
    await page.locator("#trigger").focus();
    await page.keyboard.press("Enter");
    for (const item of await page.getByRole("menuitem").all()) await expect(item).toHaveAttribute("tabindex", "-1");
    await page.keyboard.press("d");
    await expect(page.getByRole("menuitem", { name: "Duplicate" })).toBeFocused();
    await page.keyboard.press("d");
    await expect(page.getByRole("menuitem", { name: "Delete" })).toBeFocused();
    await pressTab(page);
    await expect(page.locator("[data-cu-dropdown-content]")).toBeHidden();
  });

  test("Escape 與外部點擊關閉選單", async ({ page }) => {
    const trigger = page.locator("#trigger");
    const content = page.locator("[data-cu-dropdown-content]");

    await trigger.click();
    await page.keyboard.press("Escape");
    await expect(content).toBeHidden();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");

    await trigger.click();
    await expect(content).toBeVisible();
    await page.click("#outside");
    await expect(content).toBeHidden();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
