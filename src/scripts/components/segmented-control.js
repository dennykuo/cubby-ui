import { defineComponent } from "../core/component.js";
// ── Segmented Control ─────────────────────────────────────────
export default defineComponent({
  name: "segmented-control",
  selector: "[data-cu-segmented]",
  setup(control) {
    const inputs = /** @type {NodeListOf<HTMLInputElement>} */ (control.querySelectorAll(".cu-segmented-input"));

    if (inputs.length) {
      // Radio input mode
      function updateActive() {
        inputs.forEach(function (input) {
          const label = input.nextElementSibling;
          if (label && label.classList.contains("cu-segmented-item")) {
            label.classList.toggle("cu-segmented-item-active", input.checked);
          }
        });
      }

      inputs.forEach(function (input) {
        input.addEventListener("change", updateActive);
      });

      updateActive();
    } else {
      // Button mode
      const buttons = control.querySelectorAll(".cu-segmented-item");
      buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          buttons.forEach(function (b) {
            b.classList.remove("cu-segmented-item-active");
          });
          btn.classList.add("cu-segmented-item-active");
        });
      });
    }
  },
});
