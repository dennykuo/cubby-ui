import { test, expect, type Page } from "@playwright/test";
import { openFixture, pressTab } from "./helpers";

/**
 * Menubar（WAI-ARIA APG Menubar）：roving tabindex、← / → 在選單間移動、↓ 開啟並進入選單、Esc 關閉並回到 trigger。
 */
const trigger = (page: Page, name: string) => page.locator("[data-cu-menubar-trigger]", { hasText: name });
const panel = (page: Page, name: string) =>
  page.locator("[data-cu-menubar-menu]", { has: trigger(page, name) }).locator("[data-cu-menubar-content]");

test.describe("Menubar", () => {
  test.beforeEach(async ({ page }) => {
    await openFixture(page, "menubar");
  });

  test("ARIA：menubar / menuitem / menu / separator，只有一個 trigger 在 Tab 順序中", async ({ page }) => {
    await expect(page.locator("#bar")).toHaveAttribute("role", "menubar");
    await expect(trigger(page, "File")).toHaveAttribute("role", "menuitem");
    await expect(trigger(page, "File")).toHaveAttribute("aria-haspopup", "menu");
    await expect(trigger(page, "File")).toHaveAttribute("aria-expanded", "false");
    await expect(panel(page, "File")).toHaveAttribute("role", "menu");
    await expect(panel(page, "File").locator(".cu-menubar-separator")).toHaveAttribute("role", "separator");
    await expect(trigger(page, "File")).toHaveAttribute("tabindex", "0");
    await expect(trigger(page, "Edit")).toHaveAttribute("tabindex", "-1");

    await page.locator("#before").focus();
    await pressTab(page);
    await expect(trigger(page, "File")).toBeFocused();
    await pressTab(page);
    await expect(page.locator("#outside")).toBeFocused();
  });

  test("← / → 在 trigger 間移動（循環），Home / End，tab 停駐點跟著移動", async ({ page }) => {
    await trigger(page, "File").focus();
    await page.keyboard.press("ArrowRight");
    await expect(trigger(page, "Edit")).toBeFocused();
    await expect(trigger(page, "Edit")).toHaveAttribute("tabindex", "0");
    await expect(trigger(page, "File")).toHaveAttribute("tabindex", "-1");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await expect(trigger(page, "View")).toBeFocused();
    await page.keyboard.press("Home");
    await expect(trigger(page, "File")).toBeFocused();
    await page.keyboard.press("End");
    await expect(trigger(page, "View")).toBeFocused();
    await expect(panel(page, "View")).toBeHidden();
  });

  test("↓ 開啟並聚焦第一項、↑ 聚焦最後一項；選單內 ↓ 略過停用項目", async ({ page }) => {
    await trigger(page, "Edit").focus();
    await page.keyboard.press("ArrowDown");
    await expect(panel(page, "Edit")).toBeVisible();
    await expect(trigger(page, "Edit")).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("menuitem", { name: "Undo" })).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("menuitem", { name: "Cut" })).toBeFocused();
    await page.keyboard.press("Escape");
    await page.keyboard.press("ArrowUp");
    await expect(page.getByRole("menuitem", { name: "Cut" })).toBeFocused();
  });

  test("選單內 ← / → 關閉目前選單並開啟相鄰選單", async ({ page }) => {
    await trigger(page, "File").focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("menuitem", { name: "New" })).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(panel(page, "File")).toBeHidden();
    await expect(panel(page, "Edit")).toBeVisible();
    await expect(page.getByRole("menuitem", { name: "Undo" })).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await expect(panel(page, "View")).toBeVisible();
    await expect(page.getByRole("menuitem", { name: "Zoom In" })).toBeFocused();
  });

  test("Esc 關閉選單並把焦點還給 trigger（滑鼠開啟也一樣）", async ({ page }) => {
    await trigger(page, "File").click();
    await expect(panel(page, "File")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(panel(page, "File")).toBeHidden();
    await expect(trigger(page, "File")).toHaveAttribute("aria-expanded", "false");
    await expect(trigger(page, "File")).toBeFocused();
  });

  test("執行項目後關閉；外部點擊關閉；開啟時滑鼠移到其他 trigger 會切換", async ({ page }) => {
    await trigger(page, "File").click();
    await page.getByRole("menuitem", { name: "Open" }).click();
    await expect.poll(() => page.evaluate(() => (window as any).__clicked)).toBe("Open");
    await expect(panel(page, "File")).toBeHidden();

    await trigger(page, "File").click();
    await trigger(page, "View").hover();
    await expect(panel(page, "File")).toBeHidden();
    await expect(panel(page, "View")).toBeVisible();
    await page.locator("#outside").click();
    await expect(panel(page, "View")).toBeHidden();
  });

  test("開關時派發 cu:menubar:open / close（detail.menu）", async ({ page }) => {
    await page.evaluate(() => {
      (window as any).__ev = [];
      for (const t of ["cu:menubar:open", "cu:menubar:close"])
        document.addEventListener(t, (e: Event) =>
          (window as any).__ev.push(
            t + ":" + (e as CustomEvent).detail.menu.querySelector("[data-cu-menubar-trigger]").textContent,
          ),
        );
    });
    await trigger(page, "File").click();
    await page.keyboard.press("Escape");
    expect(await page.evaluate(() => (window as any).__ev)).toEqual(["cu:menubar:open:File", "cu:menubar:close:File"]);
  });
});
