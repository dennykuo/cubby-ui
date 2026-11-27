import { defineComponent } from "../core/component.js";

// ── Search Input clear button ───────────────────────────────────
/**
 * Search Input clear button — empties the search field, returns focus to it and dispatches a
 * bubbling `input` event (so live-search listeners re-run). Disabled / read-only fields are left
 * untouched. Visibility stays CSS-driven: the button is transparent while the field shows its
 * placeholder.
 *
 * HTML structure:
 *   <div class="cu-input-search">
 *     <svg class="cu-input-search-icon" aria-hidden="true">...</svg>
 *     <input type="search" class="cu-input-search-field" placeholder="Search..." aria-label="Search" />
 *     <button type="button" class="cu-input-search-clear" data-cu-search-clear aria-label="Clear search">
 *       <svg aria-hidden="true">...</svg>
 *     </button>
 *   </div>
 */
export default defineComponent({
  name: "search-clear",
  selector: "[data-cu-search-clear]",
  setup(btn) {
    btn.addEventListener("click", function () {
      // 點擊時才查詢：輸入框被替換（Livewire / HTMX）後仍指向目前的欄位
      const wrapper = btn.closest(".cu-input-search");
      const field = /** @type {HTMLInputElement | null} */ (wrapper && wrapper.querySelector(".cu-input-search-field"));
      if (!field || field.disabled || field.readOnly) return;
      field.value = "";
      field.focus();
      // 最後派發：監聽 input 的程式（例如移動焦點到結果清單）不會被之後的 focus() 蓋掉
      field.dispatchEvent(new Event("input", { bubbles: true }));
    });
  },
});
