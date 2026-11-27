import { defineComponent } from "../core/component.js";

/**
 * Generic overlay initializer — shared logic for Dialog, Drawer, Alert Dialog.
 *
 * @param {Object} config
 * @param {string} config.triggerAttr     - data attribute on trigger element (value = dialog id)
 * @param {string} config.dialogAttr      - data attribute on <dialog> element
 * @param {string[]} config.closeAttrs    - data attributes that close the dialog when clicked
 * @param {boolean} config.closeOnBackdrop - whether clicking outside closes the dialog
 * @param {string} [config.titleClass]    - class of title element for aria-labelledby
 * @param {string} [config.descClass]     - class of description element for aria-describedby
 * @param {string} [config.role]          - ARIA role override (e.g. "alertdialog")
 *
 * Uses native <dialog> element with showModal() for proper focus trap and backdrop.
 * Focus is restored to the trigger element when dialog closes.
 */
// --- Mobile Nav helpers ---
function closeMobileNav(mn) {
  mn.panel.removeAttribute("data-cu-mobile-nav-open");
  mn.backdrop.removeAttribute("data-cu-mobile-nav-open");
  mn.trigger.setAttribute("aria-expanded", "false");
  // Only restore scroll if we locked it (skip for absolute-positioned demo panels)
  if (getComputedStyle(mn.panel).position !== "absolute") {
    document.body.style.overflow = "";
  }
  mn.trigger.focus();
}

/**
 * Mobile Navigation — slide-in panel for mobile header navigation.
 *
 * HTML structure:
 * ```html
 * <header class="cu-header">
 *   <div class="cu-header-inner">
 *     <button data-cu-mobile-nav-trigger="main-nav" aria-label="Open menu" aria-expanded="false">☰</button>
 *     <div class="cu-header-brand">Brand</div>
 *     <div class="cu-header-nav">
 *       <nav class="cu-nav">
 *         <a class="cu-nav-item" href="#">Home</a>
 *       </nav>
 *     </div>
 *   </div>
 * </header>
 * <div id="main-nav" class="cu-header-mobile-backdrop" data-cu-mobile-nav></div>
 * <nav id="main-nav-panel" class="cu-header-mobile-nav"
 *      data-cu-mobile-nav-panel="main-nav" data-cu-mobile-nav-clone
 *      role="dialog" aria-modal="true" aria-label="Navigation menu">
 *   <div class="cu-header-mobile-header">
 *     <span>Brand</span>
 *     <button data-cu-mobile-nav-close class="cu-header-mobile-close" aria-label="Close menu">✕</button>
 *   </div>
 *   <div class="cu-header-mobile-content"></div>
 * </nav>
 * ```
 * Add `data-cu-mobile-nav-clone` to auto-clone desktop nav into the panel.
 */
export default defineComponent({
  name: "mobile-nav",
  selector: "[data-cu-mobile-nav-trigger]",
  events: ["open", "close"],
  setup(trigger, ctx) {
    const backdropId = trigger.getAttribute("data-cu-mobile-nav-trigger");
    const backdrop = document.getElementById(backdropId);
    const panel = document.querySelector("[data-cu-mobile-nav-panel='" + backdropId + "']");
    if (!backdrop || !panel) return;

    // Auto-clone desktop nav if panel has data-cu-mobile-nav-clone
    if (panel.hasAttribute("data-cu-mobile-nav-clone")) {
      const content = panel.querySelector(".cu-header-mobile-content");
      if (content && content.children.length === 0) {
        const header = trigger.closest(".cu-header");
        if (header) {
          const desktopNav = header.querySelector(".cu-header-nav");
          if (desktopNav) {
            const clone = /** @type {Element} */ (desktopNav.cloneNode(true));
            // Convert to vertical mobile nav
            clone.classList.remove("cu-header-nav");
            clone.classList.remove("hidden");
            clone.removeAttribute("class");
            const navEl = clone.querySelector(".cu-nav");
            if (navEl) {
              navEl.classList.add("cu-nav-vertical");
              content.appendChild(navEl);
            } else {
              // The clone itself might be the nav wrapper
              const items = clone.querySelectorAll(".cu-nav-item");
              if (items.length > 0) {
                const newNav = document.createElement("nav");
                newNav.className = "cu-nav cu-nav-vertical";
                items.forEach(function (item) {
                  newNav.appendChild(item.cloneNode(true));
                });
                content.appendChild(newNav);
              }
            }
          }
        }
      }
    }

    const closeBtn = /** @type {HTMLElement} */ (panel.querySelector("[data-cu-mobile-nav-close]"));

    const mn = { trigger: trigger, backdrop: backdrop, panel: panel, el: trigger };

    function isOpen() {
      return panel.hasAttribute("data-cu-mobile-nav-open");
    }
    function close() {
      if (!isOpen()) return;
      closeMobileNav(mn);
      ctx.emit("close");
    }
    function open() {
      if (isOpen()) return;
      // Drop the FOUC-guard `hidden` attribute (UA-hidden until CSS loads) so
      // the panel re-enters the a11y tree; the closed state is governed by the
      // CSS display:none from here on.
      panel.removeAttribute("hidden");
      backdrop.removeAttribute("hidden");
      panel.setAttribute("data-cu-mobile-nav-open", "");
      backdrop.setAttribute("data-cu-mobile-nav-open", "");
      trigger.setAttribute("aria-expanded", "true");
      // Skip scroll lock when panel is absolutely positioned (e.g. inside a demo preview)
      if (getComputedStyle(panel).position !== "absolute") {
        document.body.style.overflow = "hidden";
      }
      if (closeBtn) closeBtn.focus({ preventScroll: true });
      ctx.emit("open");
    }

    trigger.addEventListener("click", open);

    if (closeBtn) {
      closeBtn.addEventListener("click", close);
    }

    backdrop.addEventListener("click", close);
    ctx.on("keydown", function (e) {
      if (e.key === "Escape") close();
    });

    return { open: open, close: close, isOpen: isOpen };
  },
});
