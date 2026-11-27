import { defineComponent } from "../core/component.js";
import { createFloating } from "../core/floating.js";
import {
  createDebouncer,
  focusWithinOrLost,
  genId,
  navigateItems,
  readDelay,
  setupComboboxAria,
} from "../core/utils.js";

const NAV_KEYS = ["Enter", "ArrowDown", "ArrowUp", "Home", "End"];

/**
 * Multi Select — searchable multi-selection dropdown with tag display.
 *
 * HTML structure:
 * ```html
 * <div class="cu-multi-select" data-cu-multi-select>
 *   <div class="cu-multi-select-control">
 *     <div class="cu-multi-select-tags" data-cu-multi-select-tags></div>
 *     <button type="button" class="cu-multi-select-trigger" data-cu-multi-select-trigger>
 *       <span class="cu-multi-select-placeholder" data-cu-multi-select-placeholder>Select...</span>
 *       <svg class="cu-multi-select-icon">…</svg>
 *     </button>
 *   </div>
 *   <div class="cu-multi-select-content" data-cu-multi-select-content hidden>
 *     <div class="cu-multi-select-search">
 *       <input class="cu-multi-select-input" data-cu-multi-select-input placeholder="Search...">
 *     </div>
 *     <div class="cu-multi-select-list" data-cu-multi-select-list>
 *       <div class="cu-multi-select-empty" data-cu-multi-select-empty hidden>No results</div>
 *       <div class="cu-multi-select-item" data-cu-multi-select-item data-cu-value="val1">Option 1</div>
 *     </div>
 *   </div>
 * </div>
 * ```
 * - `data-cu-value`: REQUIRED on each item for tag rendering. Value must be unique.
 * - `cu-multi-select-item-active`: pre-selected items at init time.
 * - Tags are auto-rendered in `data-cu-multi-select-tags`, a SIBLING of the trigger inside `cu-multi-select-control`
 *   (which draws the box): each tag's remove control is a real `<button type="button">`, so it must not be nested in
 *   the trigger button. Older markup with the tags container inside the trigger is restructured on init (the control
 *   wrapper is created and the placeholder moved into the trigger). Clicking empty space in the control opens the panel.
 * - Removing a tag from the keyboard moves focus to the next tag's remove button, or the trigger after the last one.
 * - The trigger keeps the placeholder text as its accessible name while tags hide it, unless it already has
 *   `aria-label` / `aria-labelledby` / a `<label for>`: `aria-labelledby` → placeholder with a search input (the trigger
 *   stays a button), `aria-label` = placeholder text without one (select-only combobox, see setupComboboxAria()).
 * - `data-cu-multi-select-debounce="300"`: optional, on the root. Delays filtering by N ms after typing
 *   (default: filter immediately). Clearing the query, arrow keys and Enter apply pending filtering at once.
 * - Fires `cu:multiselect:search` ({ query }) whenever the applied query changes — hook remote search here.
 * - `data-cu-multi-select-remove-text="Remove {label}"`: optional, on the root. Accessible name template for
 *   the generated tag remove buttons; `{label}` is replaced with the item text (default "Remove {label}").
 * - ARIA: same combobox wiring as Combobox (search input, or the trigger when there is none, owns
 *   aria-activedescendant).
 */
export default defineComponent({
  name: "multi-select",
  selector: "[data-cu-multi-select]",
  events: ["open", "close", "change", "search"],
  // 0.5 前事件名稱為 cu:multiselect:*（與 `data-cu-multi-select` 不一致），過渡期同時派發
  legacyEvents: { change: "cu:multiselect:change", search: "cu:multiselect:search" },
  setup(ms, ctx) {
    const trigger = /** @type {HTMLElement} */ (ms.querySelector("[data-cu-multi-select-trigger]"));
    const content = ms.querySelector("[data-cu-multi-select-content]");
    const input = /** @type {HTMLInputElement} */ (ms.querySelector("[data-cu-multi-select-input]"));
    const empty = ms.querySelector("[data-cu-multi-select-empty]");
    const tagsEl = ms.querySelector("[data-cu-multi-select-tags]");
    const placeholder = /** @type {HTMLElement} */ (ms.querySelector("[data-cu-multi-select-placeholder]"));
    const selected = new Set();
    if (!content) return;

    // 舊版結構相容：標籤容器在 trigger <button> 內時，產生的移除按鈕會是巢狀互動元素（HTML 不允許，parser
    // 與輔助技術都無法正確處理）。把標籤容器移到 trigger 前方，與 trigger 一起包進 .cu-multi-select-control
    if (trigger && tagsEl && trigger.contains(tagsEl)) {
      let wrapper = trigger.parentElement;
      if (!wrapper.classList.contains("cu-multi-select-control")) {
        wrapper = document.createElement("div");
        wrapper.className = "cu-multi-select-control";
        trigger.parentElement.insertBefore(wrapper, trigger);
        wrapper.appendChild(trigger);
      }
      wrapper.insertBefore(tagsEl, trigger);
    }
    // placeholder 屬於 trigger（標籤容器由 JS 全權管理，渲染時會清空）
    if (trigger && placeholder && !trigger.contains(placeholder)) trigger.insertBefore(placeholder, trigger.firstChild);
    // 外框 = trigger 與標籤容器共同的父元素；若它也包住面板（沒有 control、直接放在根元素下）則不轉送點擊，
    // 否則點選項目也會被當成點擊 trigger 而關閉面板
    const parent = trigger && trigger.parentElement;
    const control =
      parent && tagsEl && parent.contains(tagsEl) && !(content && parent.contains(content)) ? parent : null;

    // Dynamic items query — always returns fresh NodeList
    function getItems() {
      return ms.querySelectorAll("[data-cu-multi-select-item]");
    }

    // ARIA setup
    function syncItemsAria() {
      getItems().forEach(function (item) {
        item.setAttribute("role", "option");
        if (!item.hasAttribute("aria-selected")) {
          item.setAttribute("aria-selected", item.classList.contains("cu-multi-select-item-active") ? "true" : "false");
        }
      });
    }
    if (trigger) {
      trigger.setAttribute("aria-haspopup", "listbox");
      trigger.setAttribute("aria-expanded", "false");
      // 未指定 type 的 <button> 在 <form> 內預設為 submit，開啟面板會送出表單
      if (trigger.tagName === "BUTTON" && !trigger.hasAttribute("type"))
        /** @type {HTMLButtonElement} */ (trigger).type = "button";
      // 有搜尋框時 trigger 仍是 button、以文字命名，但選取後 placeholder 隱藏、trigger 只剩圖示：沒有其他命名來源時，
      // 以（隱藏的）placeholder 文字命名。沒有搜尋框時 trigger 為 combobox，由下方 setupComboboxAria() 補 aria-label
      const labels = /** @type {HTMLButtonElement} */ (trigger).labels;
      if (
        input &&
        placeholder &&
        !trigger.hasAttribute("aria-label") &&
        !trigger.hasAttribute("aria-labelledby") &&
        !(labels && labels.length)
      ) {
        if (!placeholder.id) placeholder.id = genId("cu-multi-select-placeholder");
        trigger.setAttribute("aria-labelledby", placeholder.id);
      }
    }
    if (content) {
      const list = content.querySelector("[data-cu-multi-select-list]") || content;
      list.setAttribute("role", "listbox");
      list.setAttribute("aria-multiselectable", "true");
      setupComboboxAria(
        trigger,
        input,
        content,
        list,
        "cu-multi-select-item-highlight",
        "cu-multi-select",
        placeholder,
      );
    }
    syncItemsAria();

    // Init from preset active items
    getItems().forEach(function (/** @type {HTMLElement} */ item) {
      if (item.classList.contains("cu-multi-select-item-active")) {
        selected.add(item.dataset.cuValue || "");
      }
    });

    function renderTags() {
      if (!tagsEl) return;
      // 清空（含標記中的空白文字節點），沒有標籤時 :empty 讓容器不佔空間
      tagsEl.textContent = "";
      if (selected.size === 0) {
        if (placeholder) placeholder.hidden = false;
      } else {
        if (placeholder) placeholder.hidden = true;
        selected.forEach(function (val) {
          // 逐一比對而非組 selector 字串：值含引號、反斜線時 querySelector 會拋錯
          /** @type {HTMLElement | null} */
          let item = null;
          getItems().forEach(function (/** @type {HTMLElement} */ i) {
            if (!item && (i.dataset.cuValue || "") === val) item = i;
          });
          if (!item) return;
          const tag = document.createElement("span");
          tag.className = "cu-multi-select-tag";
          tag.appendChild(document.createTextNode(item.textContent));
          const removeBtn = document.createElement("button");
          removeBtn.type = "button"; // 預設 submit：放在 <form> 內點擊會送出表單
          removeBtn.className = "cu-multi-select-tag-remove";
          removeBtn.setAttribute("data-cu-remove", val);
          removeBtn.textContent = "\u00d7";
          // 只有「×」時螢幕閱讀器會讀成 "times"；以 data-cu-multi-select-remove-text 模板（{label} 為項目文字）命名
          const label = (item.textContent || "").replace(/\s+/g, " ").trim();
          removeBtn.setAttribute(
            "aria-label",
            (ms.getAttribute("data-cu-multi-select-remove-text") || "Remove {label}").split("{label}").join(label),
          );
          removeBtn.addEventListener("click", function (e) {
            // 這裡必須阻止冒泡：handler 會把按鈕移出 DOM，冒泡到 document 時 contains() 會把它誤判為
            // 外部點擊而關閉面板；同時避免冒泡到 control 而開啟面板
            e.stopPropagation();
            const hadFocus = document.activeElement === removeBtn;
            const index = Array.from(selected).indexOf(val);
            selected.delete(val);
            item.classList.remove("cu-multi-select-item-active");
            item.setAttribute("aria-selected", "false");
            renderTags();
            // 按鈕已隨標籤移除：鍵盤使用者的焦點移到遞補位置的下一個標籤，最後一個之後為 trigger（Tab 順序的下一站）
            if (hadFocus) {
              const nextBtn = /** @type {HTMLElement} */ (
                tagsEl.querySelectorAll(".cu-multi-select-tag-remove")[index]
              );
              if (nextBtn) nextBtn.focus();
              else if (trigger) trigger.focus();
            }
            ctx.emit("change", { selected: Array.from(selected) });
          });
          tag.appendChild(removeBtn);
          tagsEl.appendChild(tag);
        });
      }
    }

    function syncEmpty() {
      let visible = 0;
      getItems().forEach(function (item) {
        if (!item.hasAttribute("hidden")) visible++;
      });
      if (empty) empty.toggleAttribute("hidden", visible > 0);
    }

    // 預選項目（cu-multi-select-item-active）於初始化時渲染為標籤；沒有預選時也清掉標記中的空白
    renderTags();

    // 點擊外框的空白處（標籤之間、padding）等同點擊 trigger
    if (control) {
      control.addEventListener("click", function (e) {
        if (!trigger || trigger.contains(/** @type {Node} */ (e.target))) return;
        trigger.focus();
        trigger.click();
      });
    }

    // 選項清單寬度跟隨 trigger（原本以 w-full 跟隨容器；進入 top layer 後由定位程式設定）
    const floating = createFloating(/** @type {HTMLElement} */ (content), control || trigger || ms, {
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
    /** @param {boolean} [returnFocus] 焦點原本在面板內時移回 trigger，避免遺失 */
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
      if (!ms.isConnected) return;
      const query = input.value.toLowerCase();
      getItems().forEach(function (item) {
        const match = (item.textContent || "").toLowerCase().includes(query);
        item.toggleAttribute("hidden", !match);
        // 被過濾掉的項目不可保留鍵盤高亮，否則 Enter 會選到看不見的項目
        if (!match) item.classList.remove("cu-multi-select-item-highlight");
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
        // 清空查詢（含關閉時的重設）一律立即執行，避免重新開啟時看到過期結果
        search.run(input.value === "" ? 0 : readDelay(ms, "data-cu-multi-select-debounce"));
      });
      // 鍵盤導航 / Enter 前先套用待執行的過濾（document keydown handler 在冒泡階段才處理）
      input.addEventListener("keydown", function (e) {
        if (NAV_KEYS.indexOf(e.key) !== -1) search.flush();
      });
    }

    content &&
      content.addEventListener("click", function (e) {
        const item = /** @type {HTMLElement} */ (
          /** @type {Element} */ (e.target).closest("[data-cu-multi-select-item]")
        );
        if (!item) return;
        const val = item.dataset.cuValue || "";
        if (selected.has(val)) {
          selected.delete(val);
          item.classList.remove("cu-multi-select-item-active");
          item.setAttribute("aria-selected", "false");
        } else {
          selected.add(val);
          item.classList.add("cu-multi-select-item-active");
          item.setAttribute("aria-selected", "true");
        }
        renderTags();
        ctx.emit("change", { selected: Array.from(selected) });
      });

    ctx.on("click", function (e) {
      if (!ms.contains(e.target)) close();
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
        const active = /** @type {HTMLElement} */ (
          content.querySelector(".cu-multi-select-item-highlight:not([hidden])")
        );
        if (active) {
          active.click();
          e.preventDefault();
        }
        return;
      }
      e.preventDefault();
      navigateItems(items, e.key, "cu-multi-select-item-highlight");
    });

    return {
      open: open,
      close: () => close(),
      toggle: () => (isOpen() ? close() : open()),
      isOpen: isOpen,
      getSelected: () => Array.from(selected),
      suspend: function () {
        search.cancel();
        close();
      },
    };
  },
});
