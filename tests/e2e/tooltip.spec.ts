import { test, expect, type Page } from "@playwright/test";
import { disableTransitions, openFixture, pressTab } from "./helpers";

/**
 * Tooltip（純 CSS，`::after` 畫氣泡、`::before` 畫箭頭）：滑鼠移入或鍵盤焦點落在 trigger 上時顯示。
 * 鍵盤焦點以 `:focus-visible` 判斷（不用 `:focus-within`）：滑鼠點擊按鈕也會讓按鈕取得焦點，
 * 用 `:focus-within` 時指標移開後提示仍會卡在畫面上，直到使用者點別處。
 */

/** Tab 順序（#before 之後依序聚焦），涵蓋預設與四個位置 class，以及 class 直接加在按鈕上的寫法 */
const TOOLTIPS = ["tt-default", "tt-top", "tt-bottom", "tt-left", "tt-right", "tt-self"] as const;

const SHOWN = { bubble: "visible / 1", arrow: "visible / 1" };
const HIDDEN = { bubble: "hidden / 0", arrow: "hidden / 0" };

/** 取得焦點的元素：外層 span 內的按鈕，或本身就是按鈕（#tt-self） */
const trigger = (page: Page, id: string) => page.locator(id === "tt-self" ? `#${id}` : `#${id} button`);

/** 每個 Tooltip 氣泡（::after）與箭頭（::before）的 visibility / opacity（一次讀完，減少負載下的往返次數） */
function pseudoStates(page: Page) {
  return page.evaluate(
    (ids) =>
      Object.fromEntries(
        ids.map((id) => {
          const el = document.getElementById(id)!;
          const read = (pseudo: string) => {
            const cs = getComputedStyle(el, pseudo);
            return `${cs.visibility} / ${cs.opacity}`;
          };
          return [id, { bubble: read("::after"), arrow: read("::before") }];
        }),
      ),
    [...TOOLTIPS],
  );
}

/** 只有 shownId 顯示，其餘都隱藏 */
async function expectOnlyShown(page: Page, shownId: string | null) {
  const expected = Object.fromEntries(TOOLTIPS.map((id) => [id, id === shownId ? SHOWN : HIDDEN]));
  await expect.poll(() => pseudoStates(page)).toEqual(expected);
}

test.beforeEach(async ({ page }) => {
  await openFixture(page, "tooltip");
  // 狀態切換後立刻讀 computed style：停用 opacity / visibility 的 transition，避免讀到過渡中的值
  await disableTransitions(page);
});

test("初始全部隱藏", async ({ page }) => {
  await expectOnlyShown(page, null);
});

for (const [index, id] of TOOLTIPS.entries()) {
  test(`鍵盤 Tab 聚焦 trigger 時顯示，Tab 離開後隱藏：#${id}`, async ({ page }) => {
    await page.locator("#before").focus();
    for (let i = 0; i <= index; i++) await pressTab(page);
    await expect(trigger(page, id)).toBeFocused();
    await expectOnlyShown(page, id);

    // 焦點移到下一個 Tooltip 的 trigger（最後一個之後是 #after）：只剩下一個顯示
    await pressTab(page);
    await expect(trigger(page, id)).not.toBeFocused();
    await expectOnlyShown(page, TOOLTIPS[index + 1] ?? null);
  });
}

test("Shift+Tab 往回移動焦點時，提示跟著焦點切換", async ({ page }) => {
  await page.locator("#after").focus();
  await pressTab(page, { shift: true });
  await expectOnlyShown(page, "tt-self");
  await pressTab(page, { shift: true });
  await expectOnlyShown(page, "tt-right");
});

test("滑鼠移入時顯示，移開後隱藏（四個位置）", async ({ page }) => {
  for (const id of TOOLTIPS) {
    await page.locator(`#${id}`).hover();
    await expectOnlyShown(page, id);
  }
  await page.mouse.move(0, 0);
  await expectOnlyShown(page, null);
});

test("滑鼠點擊 trigger 後移開即隱藏（按鈕留有焦點也不會卡住提示）", async ({ page }) => {
  for (const id of ["tt-top", "tt-self"]) {
    await trigger(page, id).click();
    await expectOnlyShown(page, id);
    await page.mouse.move(0, 0);
    await expectOnlyShown(page, null);
  }
});
