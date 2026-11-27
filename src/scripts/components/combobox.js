import { defineComponent } from "../core/component.js";
import { createFloating } from "../core/floating.js";
import { createDebouncer, focusWithinOrLost, navigateItems, readDelay, setupComboboxAria } from "../core/utils.js";

const NAV_KEYS = ["Enter", "ArrowDown", "ArrowUp", "Home", "End"];

/**
 * Combobox — searchable single-select dropdown.
 *
 * HTML structure:
 * ```html
 * <div data-cu-combobox>
 *   <button class="cu-combobox-trigger" data-cu-combobox-trigger>
 *     <span data-cu-combobox-value class="cu-combobox-trigger-placeholder">Select...</span>
 *   </button>
 *   <div class="cu-combobox-content" data-cu-combobox-content hidden>
 *     <input class="cu-combobox-input" data-cu-combobox-input placeholder="Search...">
 *     <ul data-cu-combobox-list>
 *       <li class="cu-combobox-item" data-cu-combobox-item>Option 1</li>
 *       <li class="cu-combobox-item cu-combobox-item-active" data-cu-combobox-item>Selected</li>
 *     </ul>
 *     <div data-cu-combobox-empty hidden>No results</div>
 *   </div>
 * </div>
 * ```
 * - `data-cu-combobox-value`: element that displays the selected value.
 * - `cu-combobox-trigger-placeholder`: class for placeholder styling (removed on selection).
 * - `cu-combobox-item-active`: marks the currently selected item.
 * - `data-cu-combobox-list`: optional wrapper for listbox ARIA role.
 * - ARIA: the search input gets role="combobox" + aria-controls / aria-autocomplete / aria-activedescendant
 *   (keyboard-highlighted option). Without a search input the trigger becomes role="combobox" and owns
 *   aria-activedescendant instead — give it an accessible name (aria-label / <label for>).
 * - `data-cu-combobox-debounce="300"`: optional, on the root. Delays filtering by N ms after typing
 *   (default: filter immediately). Clearing the query, arrow keys and Enter apply pending filtering at once.
 * - Fires `cu:combobox:search` ({ query }) whenever the applied query changes — hook remote search here.
 */
export default defineComponent({
  name: "combobox",
  selector: "[data-cu-combobox]",
  events: ["open", "close", "change", "search"],
  setup(combobox, ctx) {
    const trigger = /** @type {HTMLElement} */ (combobox.querySelector("[data-cu-combobox-trigger]"));
    const content = combobox.querySelector("[data-cu-combobox-content]");
    const input = /** @type {HTMLInputElement} */ (combobox.querySelector("[data-cu-combobox-input]"));
    const empty = combobox.querySelector("[data-cu-combobox-empty]");
    const valueEl = combobox.querySelector("[data-cu-combobox-value]");
    if (!content) return;

    // Dynamic items query — always returns fresh NodeList
    function getItems() {
      return combobox.querySelectorAll("[data-cu-combobox-item]");
    }

    // ARIA setup
    function syncItemsAria() {
      getItems().forEach(function (item) {
        item.setAttribute("role", "option");
        if (!item.hasAttribute("aria-selected")) {
          item.setAttribute("aria-selected", item.classList.contains("cu-combobox-item-active") ? "true" : "false");
        }
      });
    }
    if (trigger) {
      trigger.setAttribute("aria-haspopup", "listbox");
      trigger.setAttribute("aria-expanded", "false");
      // 未指定 type 的 <button> 在 <form> 內預設為 submit，開啟面板會送出表單
      if (trigger.tagName === "BUTTON" && !trigger.hasAttribute("type"))
        /** @type {HTMLButtonElement} */ (trigger).type = "button";
    }
    const list = content ? content.querySelector("[data-cu-combobox-list]") || content : null;
    if (content) {
      list.setAttribute("role", "listbox");
      // 已預選值時 valueEl 顯示的是值而非 placeholder，不能拿來當名稱
      const placeholderEl = valueEl && valueEl.classList.contains("cu-combobox-trigger-placeholder") ? valueEl : null;
      setupComboboxAria(trigger, input, content, list, "cu-combobox-item-highlight", "cu-combobox", placeholderEl);
    }
    syncItemsAria();
    // 項目可在初始化後替換（例如監聽 cu:combobox:search 串接遠端搜尋）：清單子節點變動時補上 option 語意並更新空狀態
    if (content)
      new MutationObserver(function () {
        syncItemsAria();
        syncEmpty();
      }).observe(list, { childList: true });

    function syncEmpty() {
      let visible = 0;
      getItems().forEach(function (item) {
        if (!item.hasAttribute("hidden")) visible++;
      });
      if (empty) empty.toggleAttribute("hidden", visible > 0);
    }

    // 選項清單寬度跟隨 trigger（原本以 w-full 跟隨容器；進入 top layer 後由定位程式設定）
    const floating = createFloating(/** @type {HTMLElement} */ (content), trigger || combobox, {
      offset: 4,
      matchWidth: true,
    });

    function isOpen() {
      return !content.hasAttribute("hidden");
    }
    function open() {
      if (isOpen()) return;
      content.removeAttribute("hidden");
      floating.show();
      if (trigger) trigger.setAttribute("aria-expanded", "true");
      syncItemsAria();
      if (input) input.focus();
      syncEmpty();
      ctx.emit("open");
    }
    /** @param {boolean} [returnFocus] 焦點原本在面板內（已隱藏的搜尋框 / 選項）時移回 trigger，避免遺失 */
    function close(returnFocus) {
      if (!isOpen()) return;
      floating.hide();
      content.setAttribute("hidden", "");
      if (trigger) {
        trigger.setAttribute("aria-expanded", "false");
        if (returnFocus) trigger.focus();
      }
      if (input) {
        input.value = "";
        input.dispatchEvent(new Event("input"));
      }
      ctx.emit("close");
    }

    if (trigger)
      // 不阻止冒泡：讓 document 級 handler 關閉其他已開啟的浮層（自身因 contains 判斷不受影響）
      trigger.addEventListener("click", function () {
        if (isOpen()) close();
        else open();
      });

    let lastQuery = "";
    function filterItems() {
      if (!combobox.isConnected) return;
      const query = input.value.toLowerCase();
      getItems().forEach(function (item) {
        const match = (item.textContent || "").toLowerCase().includes(query);
        item.toggleAttribute("hidden", !match);
        // 被過濾掉的項目不可保留鍵盤高亮，否則 Enter 會選到看不見的項目
        if (!match) item.classList.remove("cu-combobox-item-highlight");
      });
      syncEmpty();
      if (input.value !== lastQuery) {
        lastQuery = input.value;
        ctx.emit("search", { query: input.value });
      }
    }
    const search = createDebouncer(filterItems);

    if (input) {
      input.addEventListener("input", function () {
        // 清空查詢（含關閉 / 選取後的重設）一律立即執行，避免重新開啟時看到過期結果
        search.run(input.value === "" ? 0 : readDelay(combobox, "data-cu-combobox-debounce"));
      });
      // 鍵盤導航 / Enter 前先套用待執行的過濾（document keydown handler 在冒泡階段才處理）
      input.addEventListener("keydown", function (e) {
        if (NAV_KEYS.indexOf(e.key) !== -1) search.flush();
      });
    }

    content &&
      content.addEventListener("click", function (e) {
        const item = /** @type {HTMLElement} */ (/** @type {Element} */ (e.target).closest("[data-cu-combobox-item]"));
        if (!item) return;
        if (valueEl) {
          valueEl.textContent = item.textContent;
          valueEl.classList.remove("cu-combobox-trigger-placeholder");
        }
        getItems().forEach(function (i) {
          i.classList.remove("cu-combobox-item-active");
          i.setAttribute("aria-selected", "false");
        });
        item.classList.add("cu-combobox-item-active");
        item.setAttribute("aria-selected", "true");
        close(true);
        ctx.emit("change", { value: item.dataset.cuValue || item.textContent, item: item });
      });

    ctx.on("click", function (e) {
      if (!combobox.contains(e.target)) close();
    });
    ctx.on("keydown", function (e) {
      if (!isOpen()) return;
      if (e.key === "Escape") {
        close(focusWithinOrLost(content));
        return;
      }
      if (NAV_KEYS.indexOf(e.key) === -1) return;
      const items = getItems();
      if (items.length === 0) return;
      if (e.key === "Enter") {
        const active = /** @type {HTMLElement} */ (content.querySelector(".cu-combobox-item-highlight:not([hidden])"));
        if (active) {
          active.click();
          e.preventDefault();
        }
        return;
      }
      e.preventDefault();
      navigateItems(items, e.key, "cu-combobox-item-highlight");
    });

    return {
      open: open,
      close: () => close(),
      toggle: () => (isOpen() ? close() : open()),
      isOpen: isOpen,
      suspend: function () {
        search.cancel();
        close();
      },
    };
  },
});
