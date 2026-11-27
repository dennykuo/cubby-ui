import { defineComponent } from "../core/component.js";
import { createFloating } from "../core/floating.js";
import { focusWithinOrLost, genId } from "../core/utils.js";

/**
 * Popover — click-triggered floating content panel.
 *
 * HTML structure:
 * ```html
 * <div data-cu-popover>
 *   <button data-cu-popover-trigger>Info</button>
 *   <div class="cu-popover-content" data-cu-popover-content hidden>
 *     Content here
 *   </div>
 * </div>
 * ```
 * - Add `hidden` to content initially.
 * - Sizes: default | cu-popover-content-sm (w-56) | cu-popover-content-lg (w-96)
 * - Closes on outside click or Escape key.
 * - ARIA: aria-haspopup="dialog" + aria-expanded + aria-controls auto-set.
 */
export default defineComponent({
  name: "popover",
  selector: "[data-cu-popover]",
  events: ["open", "close"],
  setup(popover, ctx) {
    const trigger = popover.querySelector("[data-cu-popover-trigger]");
    const content = popover.querySelector("[data-cu-popover-content]");
    if (!trigger || !content) return;

    // ARIA setup
    if (!content.id) content.id = genId("cu-popover");
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", content.id);

    content.setAttribute("hidden", "");
    const floating = createFloating(content, trigger, { offset: 8 });

    function isOpen() {
      return !content.hasAttribute("hidden");
    }
    function open() {
      if (isOpen()) return;
      content.removeAttribute("hidden");
      trigger.setAttribute("aria-expanded", "true");
      floating.show();
      ctx.emit("open");
    }
    function close() {
      if (!isOpen()) return;
      floating.hide();
      content.setAttribute("hidden", "");
      trigger.setAttribute("aria-expanded", "false");
      ctx.emit("close");
    }

    trigger.addEventListener("click", function () {
      if (isOpen()) close();
      else open();
    });
    ctx.on("click", function (e) {
      if (!popover.contains(e.target)) close();
    });
    ctx.on("keydown", function (e) {
      if (e.key !== "Escape" || !isOpen()) return;
      const restore = focusWithinOrLost(content);
      close();
      if (restore) trigger.focus();
    });

    return { open: open, close: close, toggle: () => (isOpen() ? close() : open()), isOpen: isOpen, suspend: close };
  },
});
