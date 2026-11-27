import { defineComponent } from "../core/component.js";
import { createFloating } from "../core/floating.js";
import { focusMenuItem, moveMenuFocus, setupMenu } from "../core/menu.js";
import { focusWithinOrLost, genId } from "../core/utils.js";

/**
 * @typedef {{ menu: HTMLElement, trigger: HTMLElement, content: HTMLElement, floating: ReturnType<typeof createFloating> }} MenuEntry
 */

/**
 * Menubar — top-level application menu bar with sub-menus (WAI-ARIA APG Menubar).
 *
 * HTML structure:
 * ```html
 * <div class="cu-menubar" data-cu-menubar aria-label="Application">
 *   <div class="cu-menubar-menu" data-cu-menubar-menu>
 *     <button class="cu-menubar-trigger" data-cu-menubar-trigger>File</button>
 *     <div class="cu-menubar-content" data-cu-menubar-content hidden>
 *       <button class="cu-menubar-item">New</button>
 *       <div class="cu-menubar-separator"></div>
 *       <button class="cu-menubar-item">
 *         Save <span class="cu-menubar-shortcut">⌘S</span>
 *       </button>
 *     </div>
 *   </div>
 *   <!-- More data-cu-menubar-menu elements... -->
 * </div>
 * ```
 * - Add `hidden` to each content element initially.
 * - ARIA (set by JS): root `role="menubar"`, triggers `role="menuitem"` + `aria-haspopup="menu"` / `aria-expanded`,
 *   panels `role="menu"`, items `role="menuitem"`, separators `role="separator"`. Only one trigger is in the Tab order.
 * - Keyboard on the bar: ← / → move between triggers (wrap; switches the open menu), Home / End, ↓ / Enter / Space
 *   open the menu and focus its first item, ↑ its last item. In a menu: ↑ / ↓ / Home / End / type-ahead,
 *   ← / → open the adjacent menu, Escape closes and returns focus to the trigger, Tab closes.
 * - Hovering another trigger while one menu is open auto-switches. Closes on outside click or Escape.
 * - Panels open in the top layer (Popover API) so `overflow` containers never clip them.
 * - Fires `cu:menubar:open` / `cu:menubar:close` ({ menu }) on the root.
 */
export default defineComponent({
  name: "menubar",
  selector: "[data-cu-menubar]",
  events: ["open", "close"],
  setup(/** @type {HTMLElement} */ bar, ctx) {
    /** @type {MenuEntry[]} */
    const entries = [];
    bar.querySelectorAll("[data-cu-menubar-menu]").forEach(function (menu) {
      const trigger = /** @type {HTMLElement} */ (menu.querySelector("[data-cu-menubar-trigger]"));
      const content = /** @type {HTMLElement} */ (menu.querySelector("[data-cu-menubar-content]"));
      if (!trigger || !content) return;
      entries.push({
        menu: /** @type {HTMLElement} */ (menu),
        trigger: trigger,
        content: content,
        floating: createFloating(content, trigger, { offset: 4 }),
      });
    });
    if (entries.length === 0) return;

    bar.setAttribute("role", "menubar");
    entries.forEach(function (entry, index) {
      const { menu, trigger, content } = entry;
      menu.setAttribute("role", "none");
      if (!content.id) content.id = genId("cu-menubar-content");
      trigger.setAttribute("role", "menuitem");
      trigger.setAttribute("aria-haspopup", "menu");
      trigger.setAttribute("aria-expanded", "false");
      trigger.setAttribute("aria-controls", content.id);
      trigger.setAttribute("tabindex", index === 0 ? "0" : "-1");
      if (trigger.tagName === "BUTTON" && !trigger.hasAttribute("type"))
        /** @type {HTMLButtonElement} */ (trigger).type = "button";

      setupMenu(content, {
        close: (returnFocus) => close(entry, returnFocus),
        onArrowLeft: () => switchTo(index - 1, "first"),
        onArrowRight: () => switchTo(index + 1, "first"),
      });

      trigger.addEventListener("click", function (e) {
        if (isOpen(entry)) close(entry, false);
        else open(entry, e.detail === 0 ? "first" : "menu");
      });

      // 已有選單開啟時，滑鼠移到其他 trigger 會切換
      trigger.addEventListener("mouseenter", function () {
        const current = openEntry();
        if (current && current !== entry) {
          close(current, false);
          open(entry, "menu");
        }
      });

      trigger.addEventListener("keydown", function (e) {
        const rtl = getComputedStyle(bar).direction === "rtl";
        switch (e.key) {
          case "ArrowRight":
          case "ArrowLeft": {
            e.preventDefault();
            const forward = (e.key === "ArrowRight") !== rtl;
            // 選單開啟中切換時，新選單也開啟（焦點到第一個項目）；否則只移動焦點
            switchTo(index + (forward ? 1 : -1), openEntry() ? "first" : null);
            return;
          }
          case "Home":
          case "End":
            e.preventDefault();
            switchTo(e.key === "Home" ? 0 : entries.length - 1, null);
            return;
          case "ArrowDown":
          case "ArrowUp":
            e.preventDefault();
            open(entry, e.key === "ArrowDown" ? "first" : "last");
            return;
        }
      });
    });

    /** @param {MenuEntry} entry */
    function isOpen(entry) {
      return !entry.content.hasAttribute("hidden");
    }
    function openEntry() {
      return entries.filter(isOpen)[0] || null;
    }
    /** roving tabindex：只有目前的 trigger 在 Tab 順序中 */
    function setTabStop(/** @type {MenuEntry} */ entry) {
      entries.forEach((e) => e.trigger.setAttribute("tabindex", e === entry ? "0" : "-1"));
    }
    /**
     * @param {MenuEntry} entry
     * @param {"menu" | "first" | "last"} focus
     */
    function open(entry, focus) {
      entries.forEach((e) => e !== entry && close(e, false));
      setTabStop(entry);
      if (!isOpen(entry)) {
        entry.content.removeAttribute("hidden");
        entry.trigger.setAttribute("aria-expanded", "true");
        entry.floating.show();
        ctx.emit("open", { menu: entry.menu });
      }
      if (focus === "first" || focus === "last") moveMenuFocus(entry.content, focus);
      else entry.content.focus({ preventScroll: true });
    }
    /**
     * @param {MenuEntry} entry
     * @param {boolean} returnFocus
     */
    function close(entry, returnFocus) {
      if (!isOpen(entry)) return;
      const restore = returnFocus && focusWithinOrLost(entry.content);
      focusMenuItem(entry.content, null);
      entry.floating.hide();
      entry.content.setAttribute("hidden", "");
      entry.trigger.setAttribute("aria-expanded", "false");
      if (restore) entry.trigger.focus();
      ctx.emit("close", { menu: entry.menu });
    }
    function closeAll() {
      entries.forEach((e) => close(e, false));
    }
    /**
     * 移到第 index 個 trigger（循環）；openFocus 不為 null 時開啟該選單。
     * @param {number} index
     * @param {"first" | null} openFocus
     */
    function switchTo(index, openFocus) {
      const target = entries[(index + entries.length) % entries.length];
      if (openFocus) open(target, openFocus);
      else {
        closeAll();
        setTabStop(target);
        target.trigger.focus();
      }
    }

    ctx.on("click", function (e) {
      if (!bar.contains(e.target)) closeAll();
    });
    ctx.on("keydown", function (e) {
      if (e.key !== "Escape") return;
      const current = openEntry();
      if (current) close(current, true);
    });

    return {
      /** 開啟第 index 個選單（預設第一個） */
      open: (index = 0) => entries[index] && open(entries[index], "menu"),
      close: closeAll,
      isOpen: () => openEntry() !== null,
      suspend: closeAll,
    };
  },
});
