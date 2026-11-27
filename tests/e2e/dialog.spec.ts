import { test, expect } from "@playwright/test";
import { openFixture } from "./helpers";

test.describe("Dialog / Drawer / Alert Dialog", () => {
  test.beforeEach(async ({ page }) => {
    await openFixture(page, "overlays");
  });

  test("Dialog：開啟後聚焦首個可互動元素，ARIA 連結標題與描述", async ({ page }) => {
    const dialog = page.locator("#my-dialog");
    await expect(dialog).not.toHaveAttribute("open");

    await page.click("#dialog-trigger");
    await expect(dialog).toHaveAttribute("open", "");
    await expect(page.locator("#dialog-cancel")).toBeFocused();

    const titleId = await page.locator("#my-dialog .cu-dialog-title").getAttribute("id");
    const descId = await page.locator("#my-dialog .cu-dialog-description").getAttribute("id");
    expect(titleId).toBeTruthy();
    expect(descId).toBeTruthy();
    await expect(dialog).toHaveAttribute("aria-labelledby", titleId!);
    await expect(dialog).toHaveAttribute("aria-describedby", descId!);
  });

  test("Dialog：尊重 [autofocus]，不覆寫作者指定的初始焦點", async ({ page }) => {
    await page.click("#autofocus-trigger");
    await expect(page.locator("#autofocus-dialog")).toHaveAttribute("open", "");
    await expect(page.locator("#autofocus-input")).toBeFocused();
  });

  test("Dialog：close 按鈕關閉後焦點返回觸發按鈕", async ({ page }) => {
    await page.click("#dialog-trigger");
    await page.click("#dialog-cancel");
    await expect(page.locator("#my-dialog")).not.toHaveAttribute("open");
    await expect(page.locator("#dialog-trigger")).toBeFocused();
  });

  test("Dialog：Escape 關閉後焦點返回觸發按鈕", async ({ page }) => {
    await page.click("#dialog-trigger");
    await page.keyboard.press("Escape");
    await expect(page.locator("#my-dialog")).not.toHaveAttribute("open");
    await expect(page.locator("#dialog-trigger")).toBeFocused();
  });

  test("Dialog：點擊 backdrop 關閉", async ({ page }) => {
    await page.click("#dialog-trigger");
    await expect(page.locator("#my-dialog")).toHaveAttribute("open", "");
    await page.mouse.click(2, 2);
    await expect(page.locator("#my-dialog")).not.toHaveAttribute("open");
  });

  test("Dialog：點擊對話框內部 padding 區不關閉", async ({ page }) => {
    const dialog = page.locator("#my-dialog");
    await page.click("#dialog-trigger");
    await expect(dialog).toHaveAttribute("open", "");

    // 等開場動畫（scale 0.95 → 1）結束，避免邊界框仍在變動
    await dialog.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    const box = (await dialog.boundingBox())!;
    // 邊界框內側 8px 落在 p-6（24px）padding 內，event target 仍是 <dialog> 本身
    await page.mouse.click(box.x + 8, box.y + 8);
    await page.mouse.click(box.x + box.width - 8, box.y + box.height - 8);
    await expect(dialog).toHaveAttribute("open", "");
  });

  test("Dialog：非指標觸發的 click（detail 0，座標 0,0）不視為 backdrop 點擊", async ({ page }) => {
    const dialog = page.locator("#my-dialog");
    await page.click("#dialog-trigger");
    await expect(dialog).toHaveAttribute("open", "");

    const detail = await dialog.evaluate((el: HTMLDialogElement) => {
      let d = -1;
      el.addEventListener(
        "click",
        (e) => {
          d = e.detail;
        },
        { once: true },
      );
      el.click();
      return d;
    });
    expect(detail).toBe(0);
    await expect(dialog).toHaveAttribute("open", "");
  });

  test("Drawer：開關與焦點返回", async ({ page }) => {
    const drawer = page.locator("#my-drawer");
    await page.click("#drawer-trigger");
    await expect(drawer).toHaveAttribute("open", "");
    await expect(page.locator("#drawer-x")).toBeFocused();
    const titleId = await page.locator("#my-drawer .cu-drawer-title").getAttribute("id");
    await expect(drawer).toHaveAttribute("aria-labelledby", titleId!);

    await page.click("#drawer-x");
    await expect(drawer).not.toHaveAttribute("open");
    await expect(page.locator("#drawer-trigger")).toBeFocused();
  });

  for (const [side, edge] of [
    ["my-drawer", "right"],
    ["drawer-left", "left"],
    ["drawer-top", "top"],
    ["drawer-bottom", "bottom"],
  ] as const) {
    test(`Drawer：${edge} 方向貼齊視窗${edge}緣，另一側不貼齊（LTR 與 RTL）`, async ({ page }) => {
      for (const dir of ["ltr", "rtl"]) {
        await page.evaluate((d) => document.documentElement.setAttribute("dir", d), dir);
        const trigger = side === "my-drawer" ? "#drawer-trigger" : `#${side}-trigger`;
        await page.click(trigger);
        const drawer = page.locator(`#${side}`);
        await expect(drawer).toHaveAttribute("open", "");
        // 等開啟動畫（transform）結束再量位置
        await expect
          .poll(() => drawer.evaluate((el) => getComputedStyle(el).transform))
          .toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
        const box = await drawer.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, vw: innerWidth, vh: innerHeight };
        });
        const near = (a: number, b: number) => Math.abs(a - b) < 1;
        if (edge === "right") expect(near(box.right, box.vw) && !near(box.left, 0)).toBe(true);
        if (edge === "left") expect(near(box.left, 0) && !near(box.right, box.vw)).toBe(true);
        if (edge === "top") expect(near(box.top, 0) && !near(box.bottom, box.vh)).toBe(true);
        if (edge === "bottom") expect(near(box.bottom, box.vh) && !near(box.top, 0)).toBe(true);
        await drawer.evaluate((el) => (el as HTMLDialogElement).close());
      }
    });
  }

  test("Drawer：點擊 backdrop 關閉", async ({ page }) => {
    await page.click("#drawer-trigger");
    // 右側抽屜，畫面左側為 backdrop
    await page.mouse.click(2, 200);
    await expect(page.locator("#my-drawer")).not.toHaveAttribute("open");
  });

  test("Alert Dialog：role=alertdialog，backdrop 點擊不關閉，只有 cancel / action 能關閉", async ({ page }) => {
    const alert = page.locator("#my-alert");
    await page.click("#alert-trigger");
    await expect(alert).toHaveAttribute("open", "");
    await expect(alert).toHaveAttribute("role", "alertdialog");

    await page.mouse.click(2, 2);
    await expect(alert).toHaveAttribute("open", "");

    await page.click("#alert-cancel");
    await expect(alert).not.toHaveAttribute("open");
    await expect(page.locator("#alert-trigger")).toBeFocused();

    await page.click("#alert-trigger");
    await page.click("#alert-action");
    await expect(alert).not.toHaveAttribute("open");
  });
});
