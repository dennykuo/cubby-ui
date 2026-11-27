/**
 * WAI-ARIA APG Menu（Dropdown 的 Menu Button 與 Menubar 的子選單共用）：
 * 選單開啟後焦點在項目上（roving focus，項目 tabindex="-1"，不在 Tab 順序中），
 * ↑ / ↓ 循環、Home / End、字元 typeahead，略過 `disabled` / `aria-disabled="true"` / `hidden` 的項目；
 * Enter / Space 執行項目（非 <button> 的項目也可以），Escape 關閉並把焦點還給 trigger，Tab 關閉。
 * 執行項目後關閉選單；`role="menuitemcheckbox"` / `role="menuitemradio"` 的項目（勾選類，作者自行更新 aria-checked）
 * 與加上 `data-cu-menu-keep-open` 的項目保留選單。
 */

export const MENU_ITEM_SELECTOR = ".cu-dropdown-item, .cu-menubar-item";
export const MENU_HIGHLIGHT = "cu-dropdown-item-highlight";

/**
 * @param {Element} menu
 * @returns {HTMLElement[]} 可操作的項目（依 DOM 順序）
 */
export function menuItems(menu) {
  return Array.from(/** @type {NodeListOf<HTMLElement>} */ (menu.querySelectorAll(MENU_ITEM_SELECTOR))).filter(
    function (item) {
      return (
        !item.hidden &&
        !item.hasAttribute("disabled") &&
        item.getAttribute("aria-disabled") !== "true" &&
        item.closest("[hidden]") === null
      );
    },
  );
}

/**
 * 把焦點移到項目並同步高亮 class（樣式與 forced colors 依此顯示目前項目）。
 * @param {Element} menu
 * @param {HTMLElement | null} item
 */
export function focusMenuItem(menu, item) {
  menu.querySelectorAll("." + MENU_HIGHLIGHT).forEach(function (el) {
    if (el !== item) el.classList.remove(MENU_HIGHLIGHT);
  });
  if (!item) return;
  item.classList.add(MENU_HIGHLIGHT);
  item.focus({ preventScroll: false });
}

/**
 * 依位置聚焦：first / last，或相對目前項目 next / prev（循環）。
 * @param {Element} menu
 * @param {"first" | "last" | "next" | "prev"} where
 */
export function moveMenuFocus(menu, where) {
  const items = menuItems(menu);
  if (items.length === 0) return;
  const current = items.indexOf(/** @type {HTMLElement} */ (document.activeElement));
  let index;
  if (where === "first") index = 0;
  else if (where === "last") index = items.length - 1;
  else if (where === "next") index = current === -1 ? 0 : (current + 1) % items.length;
  else index = current === -1 ? items.length - 1 : (current - 1 + items.length) % items.length;
  focusMenuItem(menu, items[index]);
}

/**
 * 初始化選單語意與鍵盤操作。
 * @param {HTMLElement} menu role="menu" 的面板
 * @param {{
 *   close: (returnFocus: boolean) => void,
 *   onArrowLeft?: () => void,
 *   onArrowRight?: () => void,
 * }} handlers
 */
export function setupMenu(menu, handlers) {
  menu.setAttribute("role", "menu");
  // 滑鼠開啟時焦點放在選單本身（不預先高亮項目），方向鍵即可開始操作
  if (!menu.hasAttribute("tabindex")) menu.setAttribute("tabindex", "-1");

  function syncItems() {
    menu.querySelectorAll(MENU_ITEM_SELECTOR).forEach(function (item) {
      if (!item.hasAttribute("role")) item.setAttribute("role", "menuitem");
      item.setAttribute("tabindex", "-1");
      // 未指定 type 的 <button> 在 <form> 內預設為 submit
      if (item.tagName === "BUTTON" && !item.hasAttribute("type"))
        /** @type {HTMLButtonElement} */ (item).type = "button";
    });
    menu.querySelectorAll(".cu-dropdown-separator, .cu-menubar-separator").forEach(function (sep) {
      sep.setAttribute("role", "separator");
    });
  }
  syncItems();

  let typeahead = "";
  let typeaheadTimer = 0;

  menu.addEventListener("keydown", function (e) {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        moveMenuFocus(menu, "next");
        return;
      case "ArrowUp":
        e.preventDefault();
        moveMenuFocus(menu, "prev");
        return;
      case "Home":
        e.preventDefault();
        moveMenuFocus(menu, "first");
        return;
      case "End":
        e.preventDefault();
        moveMenuFocus(menu, "last");
        return;
      case "Escape":
        e.preventDefault();
        // 不讓 document 級的其他 Escape 處理（例如外層 Dialog）也被觸發
        e.stopPropagation();
        handlers.close(true);
        return;
      case "Tab":
        handlers.close(false);
        return;
      case "ArrowLeft":
      case "ArrowRight": {
        const rtl = getComputedStyle(menu).direction === "rtl";
        const forward = (e.key === "ArrowRight") !== rtl;
        const handler = forward ? handlers.onArrowRight : handlers.onArrowLeft;
        if (handler) {
          e.preventDefault();
          handler();
        }
        return;
      }
      case "Enter":
      case " ": {
        const item = /** @type {HTMLElement} */ (/** @type {Element} */ (e.target).closest(MENU_ITEM_SELECTOR));
        // <button> / <a> 由瀏覽器原生觸發 click；其他元素在這裡補上
        if (item && item.tagName !== "BUTTON" && !(item.tagName === "A" && e.key === "Enter")) {
          e.preventDefault();
          item.click();
        }
        return;
      }
    }
    // 字元 typeahead：跳到下一個以輸入字元開頭的項目
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && e.key !== " ") {
      clearTimeout(typeaheadTimer);
      typeahead += e.key.toLowerCase();
      typeaheadTimer = window.setTimeout(function () {
        typeahead = "";
      }, 500);
      const items = menuItems(menu);
      const current = items.indexOf(/** @type {HTMLElement} */ (document.activeElement));
      // 重複按同一個字元：在同字首的項目間循環；輸入多個字元：從目前項目開始比對整個字串
      const repeated = /^(.)\1+$/.test(typeahead);
      const query = repeated ? typeahead[0] : typeahead;
      const start = typeahead.length > 1 && !repeated ? current : current + 1;
      const ordered = items.slice(Math.max(start, 0)).concat(items.slice(0, Math.max(start, 0)));
      const match = ordered.filter(function (item) {
        return (item.textContent || "").trim().toLowerCase().startsWith(query);
      })[0];
      if (match) focusMenuItem(menu, match);
    }
  });

  // 滑鼠移到項目上時焦點跟隨（與鍵盤高亮一致）
  menu.addEventListener("mouseover", function (e) {
    const item = /** @type {HTMLElement} */ (/** @type {Element} */ (e.target).closest(MENU_ITEM_SELECTOR));
    if (item && menuItems(menu).indexOf(item) !== -1 && document.activeElement !== item) focusMenuItem(menu, item);
  });

  // 執行項目後關閉選單並把焦點還給 trigger
  menu.addEventListener("click", function (e) {
    const item = /** @type {HTMLElement} */ (/** @type {Element} */ (e.target).closest(MENU_ITEM_SELECTOR));
    if (!item || menuItems(menu).indexOf(item) === -1 || item.hasAttribute("data-cu-menu-keep-open")) return;
    if (/^menuitem(checkbox|radio)$/.test(item.getAttribute("role") || "")) return;
    handlers.close(true);
  });

  return { syncItems: syncItems };
}
