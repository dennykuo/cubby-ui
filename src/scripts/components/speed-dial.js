import { defineComponent } from "../core/component.js";

// Speed Dial
/**
 * Speed Dial — floating action button with expandable actions.
 *
 * HTML structure:
 *   <div class="cu-speed-dial cu-speed-dial-bottom-right" data-cu-speed-dial>
 *     <div class="cu-speed-dial-actions" data-cu-speed-dial-actions>
 *       <div class="cu-speed-dial-action">...</div>
 *     </div>
 *     <button class="cu-speed-dial-trigger" data-cu-speed-dial-trigger>+</button>
 *   </div>
 */
export default defineComponent({
  name: "speed-dial",
  selector: "[data-cu-speed-dial]",
  events: ["open", "close"],
  setup(el, ctx) {
    const trigger = el.querySelector("[data-cu-speed-dial-trigger]");
    const actions = el.querySelector("[data-cu-speed-dial-actions]");
    if (!trigger || !actions) return;

    function isOpen() {
      return actions.hasAttribute("data-cu-open");
    }
    function open() {
      if (isOpen()) return;
      actions.setAttribute("data-cu-open", "");
      trigger.setAttribute("aria-expanded", "true");
      ctx.emit("open");
    }
    function close() {
      if (!isOpen()) return;
      actions.removeAttribute("data-cu-open");
      trigger.setAttribute("aria-expanded", "false");
      ctx.emit("close");
    }

    trigger.addEventListener("click", function () {
      if (isOpen()) close();
      else open();
    });
    ctx.on("click", function (e) {
      if (!el.contains(e.target)) close();
    });
    ctx.on("keydown", function (e) {
      if (e.key === "Escape") close();
    });

    return { open: open, close: close, toggle: () => (isOpen() ? close() : open()), isOpen: isOpen };
  },
});
