import { test, expect, type Page } from "@playwright/test";
import { openFixture } from "./helpers";

/**
 * RTL（`<html dir="rtl">`）鏡像
 * ---------------------------------------------------------------------------
 * 元件 CSS 以邏輯屬性（`ms-*` / `ps-*` / `start-*` / `end-*` / `border-s` / `rounded-s-*` / `text-start`…）
 * 表達「起始 / 結束側」，在 RTL 頁面會自動左右對調，LTR 結果不變。這裡挑幾個代表性的元件驗證
 * 實際渲染位置與計算後的實體屬性；名稱本身帶方向的元件（`cu-drawer-left`、`cu-toast-container-bottom-right`、
 * Tooltip 的 left / right 位置等）刻意維持實體方向，不在此列。
 */
test.skip(({ browserName }) => browserName !== "chromium", "版面量測只在 Chromium 執行");

type Rect = { left: number; right: number; top: number; bottom: number; width: number };

const rect = (page: Page, selector: string): Promise<Rect> =>
  page.locator(selector).evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width };
  });

const style = (page: Page, selector: string, props: string[], pseudo?: string) =>
  page.locator(selector).evaluate(
    (el, { props, pseudo }) => {
      const cs = getComputedStyle(el, pseudo);
      return Object.fromEntries(props.map((p) => [p, cs.getPropertyValue(p)]));
    },
    { props, pseudo },
  );

type Span = Pick<Rect, "left" | "right">;
type TimelineLayout = { root: Span; line: Span; items: { item: Span; dot: Span; text: Span }[] };

const center = (s: Span) => (s.left + s.right) / 2;

/** Timeline 各部位的水平位置。連接線是 `::before`，沒有 getBoundingClientRect，以計算後的 left / width / translate 換算 */
const timeline = (page: Page, selector: string): Promise<TimelineLayout> =>
  page.locator(selector).evaluate((root) => {
    const span = (r: DOMRect) => ({ left: r.left, right: r.right });
    const rootRect = root.getBoundingClientRect();
    const line = getComputedStyle(root, "::before");
    const lineLeft =
      rootRect.left + parseFloat(line.left) + (line.translate === "none" ? 0 : parseFloat(line.translate));
    return {
      root: span(rootRect),
      line: { left: lineLeft, right: lineLeft + parseFloat(line.width) },
      items: Array.from(root.querySelectorAll(":scope > .cu-timeline-item"), (item) => {
        const text = document.createRange();
        text.selectNodeContents(item.querySelector(".cu-timeline-title")!);
        return {
          item: span(item.getBoundingClientRect()),
          dot: span(item.querySelector(".cu-timeline-dot")!.getBoundingClientRect()),
          text: span(text.getBoundingClientRect()),
        };
      }),
    };
  });

/** 換成「距起始側的距離」：LTR 從左緣量、RTL 從右緣量；鏡像正確時 RTL 與同寬的 LTR 對照組數值相同 */
const fromStart = ({ root, line, items }: TimelineLayout, dir: "ltr" | "rtl") => {
  const out: Record<string, number> = {};
  const put = (name: string, s: Span) => {
    out[`${name} 起始側`] = dir === "ltr" ? s.left - root.left : root.right - s.right;
    out[`${name} 結束側`] = dir === "ltr" ? s.right - root.left : root.right - s.left;
  };
  put("連接線", line);
  items.forEach(({ item, dot, text }, i) => {
    put(`第 ${i + 1} 項`, item);
    put(`第 ${i + 1} 項圓點`, dot);
    put(`第 ${i + 1} 項文字`, text);
  });
  return out;
};

const expectMirrored = (rtl: TimelineLayout, ltr: TimelineLayout) => {
  const actual = fromStart(rtl, "rtl");
  const expected = fromStart(ltr, "ltr");
  expect(Object.keys(actual)).toEqual(Object.keys(expected));
  for (const key of Object.keys(expected)) expect.soft(actual[key], key).toBeCloseTo(expected[key], 0);
};

test.beforeEach(async ({ page }) => {
  await openFixture(page, "rtl");
});

test("Blockquote：引言線與內距在右側（同頁 LTR 區塊仍在左側）", async ({ page }) => {
  expect(
    await style(page, "#blockquote", ["border-right-width", "border-left-width", "padding-right", "padding-left"]),
  ).toEqual({
    "border-right-width": "2px",
    "border-left-width": "0px",
    "padding-right": "24px",
    "padding-left": "0px",
  });
  expect(await style(page, "#blockquote-ltr", ["border-left-width", "border-right-width", "padding-left"])).toEqual({
    "border-left-width": "2px",
    "border-right-width": "0px",
    "padding-left": "24px",
  });
});

test("Search Input：搜尋圖示與預留內距在右側，清除按鈕在左側", async ({ page }) => {
  const wrapper = await rect(page, "#search");
  const icon = await rect(page, "#search-icon");
  const clear = await rect(page, "#search-clear");
  expect(wrapper.right - icon.right).toBeCloseTo(12, 0);
  expect(clear.left - wrapper.left).toBeCloseTo(8, 0);
  // 有清除按鈕時加寬結束側內距（左）；圖示的預留空間在起始側（右）
  expect(await style(page, "#search-field", ["padding-right", "padding-left"])).toEqual({
    "padding-right": "36px",
    "padding-left": "32px",
  });
});

test("Button Group：第一個按鈕在最右且右側兩角圓角，後續按鈕以右側負邊距重疊邊框", async ({ page }) => {
  const first = await rect(page, "#bg-first");
  const last = await rect(page, "#bg-last");
  expect(first.left).toBeGreaterThan(last.left);
  const firstRadius = await style(page, "#bg-first", [
    "border-top-right-radius",
    "border-bottom-right-radius",
    "border-top-left-radius",
    "border-bottom-left-radius",
  ]);
  expect(firstRadius["border-top-right-radius"]).not.toBe("0px");
  expect(firstRadius["border-bottom-right-radius"]).not.toBe("0px");
  expect(firstRadius["border-top-left-radius"]).toBe("0px");
  expect(firstRadius["border-bottom-left-radius"]).toBe("0px");
  const lastRadius = await style(page, "#bg-last", ["border-top-left-radius", "border-top-right-radius"]);
  expect(lastRadius["border-top-left-radius"]).not.toBe("0px");
  expect(lastRadius["border-top-right-radius"]).toBe("0px");
  expect(await style(page, "#bg-middle", ["margin-right", "margin-left"])).toEqual({
    "margin-right": "-1px",
    "margin-left": "0px",
  });
});

test("Input Group：前置文字在右側並圓右側兩角，輸入框圓左側兩角", async ({ page }) => {
  const text = await rect(page, "#ig-text");
  const input = await rect(page, "#ig-input");
  expect(text.left).toBeGreaterThan(input.left);
  const textRadius = await style(page, "#ig-text", ["border-top-right-radius", "border-top-left-radius"]);
  expect(textRadius["border-top-right-radius"]).not.toBe("0px");
  expect(textRadius["border-top-left-radius"]).toBe("0px");
  const inputRadius = await style(page, "#ig-input", ["border-top-left-radius", "border-top-right-radius"]);
  expect(inputRadius["border-top-left-radius"]).not.toBe("0px");
  expect(inputRadius["border-top-right-radius"]).toBe("0px");
});

test("Alert：圖示在右側、關閉按鈕在左上角", async ({ page }) => {
  const alert = await rect(page, "#alert");
  const icon = await rect(page, "#alert-icon");
  const close = await rect(page, "#alert-close");
  expect(alert.right - icon.right).toBeCloseTo(16 + 1, 0); // start-4 + 1px 邊框
  expect(close.left - alert.left).toBeCloseTo(12 + 1, 0); // end-3 + 1px 邊框
  expect(await style(page, "#alert", ["padding-right", "padding-left"])).toEqual({
    "padding-right": "40px",
    "padding-left": "40px",
  });
});

test("Dialog：關閉按鈕在左上角", async ({ page }) => {
  await page.locator("#dialog").evaluate((el: HTMLDialogElement) => {
    el.showModal();
    // 開啟動畫（scale 0.95 → 1）會影響 getBoundingClientRect，直接跳到結束狀態
    document.getAnimations().forEach((a) => a.finish());
  });
  const dialog = await rect(page, "#dialog");
  const close = await rect(page, "#dialog-close");
  expect(close.left - dialog.left).toBeCloseTo(16 + 1, 0); // end-4 + 1px 邊框
  expect(dialog.right - close.right).toBeGreaterThan(dialog.width / 2);
  // 標題對齊起始側（sm 以上）
  expect(await style(page, ".cu-dialog-header", ["text-align"])).toEqual({ "text-align": "start" });
});

test("Avatar：狀態點在左下角", async ({ page }) => {
  const avatar = await rect(page, "#avatar");
  const dot = await rect(page, "#avatar-status");
  expect(dot.left).toBeCloseTo(avatar.left, 0);
  expect(dot.bottom).toBeCloseTo(avatar.bottom, 0);
});

test("List：縮排在右側", async ({ page }) => {
  expect(await style(page, "#list", ["margin-right", "margin-left"])).toEqual({
    "margin-right": "24px",
    "margin-left": "0px",
  });
  expect(await style(page, "#list-item", ["padding-right", "padding-left"])).toEqual({
    "padding-right": "6px",
    "padding-left": "0px",
  });
});

test("Dropdown：快捷鍵被推到左側（結束側）", async ({ page }) => {
  const item = await rect(page, "#dropdown-item");
  const label = await rect(page, "#dropdown-label");
  const shortcut = await rect(page, "#dropdown-shortcut");
  expect(item.right - label.right).toBeCloseTo(8, 0); // px-2
  expect(shortcut.left - item.left).toBeCloseTo(8, 0);
});

test("Chat Bubble：使用者訊息的尾角在左下（結束側）", async ({ page }) => {
  const r = await style(page, "#chat-user-message", ["border-bottom-left-radius", "border-bottom-right-radius"]);
  expect(r["border-bottom-left-radius"]).toBe("4px");
  expect(r["border-bottom-right-radius"]).toBe("16px");
});

test("Table：表頭文字靠右對齊", async ({ page }) => {
  const head = await rect(page, "#table-head");
  const text = await page.locator("#table-head").evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const r = range.getBoundingClientRect();
    return { left: r.left, right: r.right };
  });
  expect(head.right - text.right).toBeCloseTo(16, 0); // px-4
  expect(text.left - head.left).toBeGreaterThan(16);
});

test("Back to Top：預設在結束側角落，cu-back-to-top-left 在起始側", async ({ page }) => {
  const width = await page.evaluate(() => document.documentElement.clientWidth);
  const fromLeft = async (sel: string) => (await rect(page, sel)).left;
  const fromRight = async (sel: string) => width - (await rect(page, sel)).right;
  expect(await fromLeft("#btt-default")).toBeCloseTo(24, 0); // RTL：結束側 = 左
  expect(await fromRight("#btt-left")).toBeCloseTo(24, 0); // RTL：起始側 = 右
  expect(await fromLeft("#btt-ltr-left")).toBeCloseTo(24, 0); // LTR：起始側 = 左
});

// Timeline：先以 LTR 對照組錨定原本的版面（LTR 輸出不變），再驗證 RTL 是它的鏡像
test("Timeline：連接線與圓點在右側，內容在圓點左側", async ({ page }) => {
  const ltr = await timeline(page, "#timeline-ltr");
  expect(ltr.line.left - ltr.root.left).toBeCloseTo(12, 0); // start-3
  for (const { dot, text } of ltr.items) {
    expect(center(dot) - ltr.root.left).toBeCloseTo(12, 0); // 圓點中心落在連接線上
    expect(text.left - ltr.root.left).toBeCloseTo(44, 0); // ps-11
  }
  expectMirrored(await timeline(page, "#timeline"), ltr);
});

test("Timeline alternating：第一項在左半、第二項在右半，圓點在中線，文字靠向中線", async ({ page }) => {
  const ltr = await timeline(page, "#timeline-alt-ltr");
  const mid = center(ltr.root);
  const [odd, even] = ltr.items;
  expect(Math.abs(center(ltr.line) - mid)).toBeLessThanOrEqual(1);
  // LTR：奇數項在右半（結束側）、偶數項在左半，文字都從中線外推 40px（ps-10 / pe-10 + text-end）
  expect(odd.item.left).toBeCloseTo(mid, 0);
  expect(even.item.right).toBeCloseTo(mid, 0);
  for (const { dot } of ltr.items) expect(Math.abs(center(dot) - mid)).toBeLessThanOrEqual(1);
  expect(odd.text.left - mid).toBeCloseTo(40, 0);
  expect(mid - even.text.right).toBeCloseTo(40, 0);
  expectMirrored(await timeline(page, "#timeline-alt"), ltr);
});

test("Timeline horizontal：第一項在最右，圓點在各項中央，連接線橫跨整列", async ({ page }) => {
  const ltr = await timeline(page, "#timeline-h-ltr");
  expect(ltr.items[0].item.left).toBeCloseTo(ltr.root.left, 0);
  for (const { item, dot, text } of ltr.items) {
    expect(center(dot)).toBeCloseTo(center(item), 0);
    expect(center(text)).toBeCloseTo(center(item), 0);
  }
  expect(ltr.line.left).toBeCloseTo(ltr.root.left, 0);
  expect(ltr.line.right).toBeCloseTo(ltr.root.right, 0);
  expectMirrored(await timeline(page, "#timeline-h"), ltr);
});
