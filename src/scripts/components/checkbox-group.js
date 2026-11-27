import { defineComponent } from "../core/component.js";
// ── Checkbox Group ────────────────────────────────────────────
export default defineComponent({
  name: "checkbox-group",
  selector: "[data-cu-checkbox-group]",
  setup(group) {
    const selectAll = /** @type {HTMLInputElement} */ (group.querySelector("[data-cu-checkbox-group-selectall]"));
    if (!selectAll) return;

    const items = /** @type {NodeListOf<HTMLInputElement>} */ (group.querySelectorAll("[data-cu-checkbox-group-item]"));

    function updateSelectAll() {
      const total = items.length;
      let checked = 0;
      items.forEach(function (cb) {
        if (cb.checked) checked++;
      });
      selectAll.checked = checked === total;
      selectAll.indeterminate = checked > 0 && checked < total;
    }

    selectAll.addEventListener("change", function () {
      const state = selectAll.checked;
      items.forEach(function (cb) {
        if (!cb.disabled) cb.checked = state;
      });
    });

    items.forEach(function (cb) {
      cb.addEventListener("change", updateSelectAll);
    });

    updateSelectAll();
  },
});
