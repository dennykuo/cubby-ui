import { defineComponent } from "../core/component.js";
import { createFloating } from "../core/floating.js";

/**
 * Hover Card — preview card shown while hovering or focusing a trigger.
 *
 * HTML structure:
 * ```html
 * <div class="cu-hover-card" data-cu-hover-card>
 *   <a href="/users/jane" data-cu-hover-card-trigger>@jane</a>
 *   <div class="cu-hover-card-content">…</div>
 * </div>
 * ```
 * - Without `data-cu-hover-card` the card works with CSS only (`:hover` / `:focus-within`, absolute positioning).
 * - With it, the card opens in the top layer (Popover API) positioned at the trigger — never clipped by `overflow`
 *   containers, flips above when there is no room below — after `data-cu-hover-card-delay` ms (default 200)
 *   on pointer enter or keyboard focus, closes 100 ms after the pointer leaves both trigger and card, on blur or Escape.
 * - The trigger is `[data-cu-hover-card-trigger]`, else the first child that is not the card.
 *   `cu-hover-card-content-top` or `data-cu-placement="top"` prefers the side above.
 * - Fires `cu:hover-card:open` / `cu:hover-card:close`.
 */
export default defineComponent({
  name: "hover-card",
  selector: "[data-cu-hover-card]",
  events: ["open", "close"],
  setup(/** @type {HTMLElement} */ root, ctx) {
    const content = /** @type {HTMLElement} */ (root.querySelector(".cu-hover-card-content"));
    const trigger = /** @type {HTMLElement} */ (
      root.querySelector("[data-cu-hover-card-trigger]") || Array.from(root.children).filter((el) => el !== content)[0]
    );
    if (!content || !trigger) return;

    const floating = createFloating(content, trigger, { offset: 8 });
    const delay = parseInt(root.getAttribute("data-cu-hover-card-delay"), 10);
    const openDelay = isNaN(delay) ? 200 : Math.max(0, delay);
    let timer = 0;

    function isOpen() {
      return content.hasAttribute("data-cu-open");
    }
    function open() {
      clearTimeout(timer);
      if (isOpen()) return;
      content.setAttribute("data-cu-open", "");
      floating.show();
      ctx.emit("open");
    }
    function close() {
      clearTimeout(timer);
      if (!isOpen()) return;
      floating.hide();
      content.removeAttribute("data-cu-open");
      ctx.emit("close");
    }
    function scheduleOpen() {
      clearTimeout(timer);
      if (!isOpen()) timer = window.setTimeout(open, openDelay);
    }
    function scheduleClose() {
      clearTimeout(timer);
      if (isOpen()) timer = window.setTimeout(close, 100);
    }

    trigger.addEventListener("pointerenter", scheduleOpen);
    trigger.addEventListener("pointerleave", scheduleClose);
    content.addEventListener("pointerenter", () => clearTimeout(timer));
    content.addEventListener("pointerleave", scheduleClose);
    trigger.addEventListener("focus", scheduleOpen);
    root.addEventListener("focusout", function (e) {
      if (!root.contains(/** @type {Node} */ (e.relatedTarget))) close();
    });
    ctx.on("keydown", function (e) {
      if (e.key === "Escape") close();
    });

    return { open: open, close: close, isOpen: isOpen, suspend: close };
  },
});
