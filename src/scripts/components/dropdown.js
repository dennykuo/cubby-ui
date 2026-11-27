import { defineComponent } from "../core/component.js";
import { createFloating } from "../core/floating.js";
import { focusMenuItem, moveMenuFocus, setupMenu } from "../core/menu.js";
import { focusWithinOrLost, genId } from "../core/utils.js";

/**
 * Dropdown Menu — click-triggered floating menu panel (WAI-ARIA APG Menu Button).
 *
 * HTML structure:
 * ```html
 * <div data-cu-dropdown>
 *   <button data-cu-dropdown-trigger>Options</button>
 *   <div class="cu-dropdown-content" data-cu-dropdown-content hidden>
 *     <div class="cu-dropdown-label">Label</div>
 *     <button class="cu-dropdown-item">Item</button>
 *     <div class="cu-dropdown-separator"></div>
 *     <button class="cu-dropdown-item">Item 2</button>
 *   </div>
 * </div>
 * ```
 * - Add `hidden` to content element initially.
 * - The panel opens in the top layer (Popover API) positioned under the trigger, so `overflow` containers
 *   (tables, scrollable dialogs) never clip it; it flips above when there is no room below.
 *   `data-cu-placement="top" | "bottom-end" | …` on the content sets the preferred side / alignment.
 * - Keyboard: Enter / Space / ↓ on the trigger open the menu and focus the first item, ↑ the last item;
 *   in the menu ↑ / ↓ (wrap), Home / End, type-ahead, Enter / Space activate, Escape closes and returns focus,
 *   Tab closes. Disabled (`disabled` / `aria-disabled="true"`) items are skipped.
 * - Activating an item closes the menu (add `data-cu-menu-keep-open` to an item to keep it open).
 * - Closes on outside click or Escape. Fires `cu:dropdown:open` / `cu:dropdown:close`.
 */
export default defineComponent({
  name: "dropdown",
  selector: "[data-cu-dropdown]",
  events: ["open", "close"],
  setup(/** @type {HTMLElement} */ dropdown, ctx) {
    const trigger = /** @type {HTMLElement} */ (dropdown.querySelector("[data-cu-dropdown-trigger]"));
    const content = /** @type {HTMLElement} */ (dropdown.querySelector("[data-cu-dropdown-content]"));
    if (!trigger || !content) return;

    if (!content.id) content.id = genId("cu-dropdown-content");
    trigger.setAttribute("aria-haspopup", "menu");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", content.id);
    if (trigger.tagName === "BUTTON" && !trigger.hasAttribute("type"))
      /** @type {HTMLButtonElement} */ (trigger).type = "button";

    const floating = createFloating(content, trigger, { offset: 4 });

    function isOpen() {
      return !content.hasAttribute("hidden");
    }
    /** @param {"menu" | "first" | "last"} [focus] 開啟後焦點：選單本身（滑鼠）或第一 / 最後一個項目（鍵盤） */
    function open(focus) {
      if (!isOpen()) {
        content.removeAttribute("hidden");
        trigger.setAttribute("aria-expanded", "true");
        floating.show();
        ctx.emit("open");
      }
      if (focus === "first" || focus === "last") moveMenuFocus(content, focus);
      else if (focus === "menu") content.focus({ preventScroll: true });
    }
    /** @param {boolean} [returnFocus] */
    function close(returnFocus) {
      if (!isOpen()) return;
      const restore = returnFocus && focusWithinOrLost(content);
      focusMenuItem(content, null);
      floating.hide();
      content.setAttribute("hidden", "");
      trigger.setAttribute("aria-expanded", "false");
      if (restore) trigger.focus();
      ctx.emit("close");
    }

    setupMenu(content, { close: close });

    // 不阻止冒泡：讓 document 級 handler 關閉其他已開啟的浮層（自身因 contains 判斷不受影響）
    trigger.addEventListener("click", function (e) {
      if (isOpen()) close(false);
      // 鍵盤（Enter / Space）觸發的 click：detail 為 0
      else open(e.detail === 0 ? "first" : "menu");
    });
    trigger.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        open(e.key === "ArrowDown" ? "first" : "last");
      }
    });

    ctx.on("click", function (e) {
      if (!dropdown.contains(e.target)) close(false);
    });
    ctx.on("keydown", function (e) {
      if (e.key === "Escape" && isOpen()) close(true);
    });

    return {
      open: () => open("menu"),
      close: () => close(false),
      toggle: () => (isOpen() ? close(false) : open("menu")),
      isOpen: isOpen,
      // destroy() / 元素移除時收起選單（停止捲動定位監聽）
      suspend: () => close(false),
    };
  },
});
