import { defineComponent } from "../core/component.js";
// ── Password Input ──────────────────────────────────────────────
export default defineComponent({
  name: "password-input",
  selector: "[data-cu-password-input]",
  setup(container) {
    const field = /** @type {HTMLInputElement} */ (container.querySelector(".cu-password-input-field"));
    const toggle = container.querySelector("[data-cu-password-toggle]");
    const iconShow = /** @type {HTMLElement | SVGElement} */ (container.querySelector("[data-cu-password-icon-show]"));
    const iconHide = /** @type {HTMLElement | SVGElement} */ (container.querySelector("[data-cu-password-icon-hide]"));
    if (!field || !toggle) return;

    toggle.addEventListener("click", function () {
      const isPassword = field.type === "password";
      field.type = isPassword ? "text" : "password";
      if (iconShow) iconShow.style.display = isPassword ? "none" : "";
      if (iconHide) iconHide.style.display = isPassword ? "" : "none";
    });
  },
});
