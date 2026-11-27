import { defineComponent } from "../core/component.js";

// Back to Top
/**
 * Back to Top — scroll-to-top button that appears after scrolling.
 *
 * HTML structure:
 *   <button class="cu-back-to-top" data-cu-back-to-top data-cu-back-to-top-threshold="300">↑</button>
 */
export default defineComponent({
  name: "back-to-top",
  selector: "[data-cu-back-to-top]",
  setup(el) {
    const threshold = parseInt(el.getAttribute("data-cu-back-to-top-threshold") || "300", 10);

    function onScroll() {
      if (window.scrollY > threshold) {
        el.setAttribute("data-cu-visible", "");
      } else {
        el.removeAttribute("data-cu-visible");
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    el.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // destroy() / 元素移除時移除 window scroll 監聽；之後再 init() 時由 resume() 加回（click 監聽在元素上，不受影響）
    return {
      suspend: function () {
        window.removeEventListener("scroll", onScroll);
      },
      resume: function () {
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
      },
    };
  },
});
