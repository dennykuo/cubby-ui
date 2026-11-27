import { defineComponent } from "../core/component.js";
// ── Carousel ──────────────────────────────────────────────────
export default defineComponent({
  name: "carousel",
  selector: "[data-cu-carousel]",
  setup(carousel) {
    const viewport = /** @type {HTMLElement} */ (carousel.querySelector("[data-cu-carousel-viewport]"));
    const prevBtn = /** @type {HTMLButtonElement} */ (carousel.querySelector("[data-cu-carousel-prev]"));
    const nextBtn = /** @type {HTMLButtonElement} */ (carousel.querySelector("[data-cu-carousel-next]"));
    const dots = carousel.querySelectorAll("[data-cu-carousel-dot]");
    if (!viewport) return;

    const slides = /** @type {NodeListOf<HTMLElement>} */ (viewport.querySelectorAll("[data-cu-carousel-slide]"));
    if (!slides.length) return;

    function getSlideWidth() {
      return slides[0].offsetWidth;
    }

    function getCurrentIndex() {
      return Math.round(viewport.scrollLeft / getSlideWidth());
    }

    function updateState() {
      const index = getCurrentIndex();
      const visibleSlides = Math.round(viewport.offsetWidth / getSlideWidth());
      const maxScrollIndex = Math.max(0, slides.length - visibleSlides);

      if (prevBtn) prevBtn.disabled = index <= 0;
      if (nextBtn) nextBtn.disabled = index >= maxScrollIndex;

      dots.forEach(function (dot, i) {
        dot.classList.toggle("cu-carousel-dot-active", i === index);
      });
    }

    function scrollToIndex(index) {
      viewport.scrollTo({ left: index * getSlideWidth(), behavior: "smooth" });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        const index = getCurrentIndex();
        if (index > 0) scrollToIndex(index - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        const index = getCurrentIndex();
        const visibleSlides = Math.round(viewport.offsetWidth / getSlideWidth());
        const maxScrollIndex = Math.max(0, slides.length - visibleSlides);
        if (index < maxScrollIndex) scrollToIndex(index + 1);
      });
    }

    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () {
        scrollToIndex(i);
      });
    });

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      const origScrollTo = viewport.scrollTo.bind(viewport);
      viewport.scrollTo = function (opts) {
        origScrollTo({ left: opts.left, behavior: "auto" });
      };
    }

    viewport.addEventListener("scroll", updateState);
    updateState();
  },
});
