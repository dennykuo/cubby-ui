import { defineComponent } from "../core/component.js";

// Tour / Spotlight
/**
 * Tour — multi-step guided tour with spotlight highlighting.
 *
 * HTML structure (programmatic — no static HTML needed):
 *   CubbyUI managed via data-cu-tour on a container.
 *
 * Usage:
 *   <div data-cu-tour data-cu-tour-steps='[{"target":"#btn","title":"Click here","description":"This is a button."}]'>
 *   </div>
 *
 * Step format: { target: CSS selector, title, description, placement?: top|bottom|left|right }
 */
export default defineComponent({
  name: "tour",
  selector: "[data-cu-tour]",
  events: ["complete"],
  setup(el, ctx) {
    const stepsAttr = el.getAttribute("data-cu-tour-steps");
    if (!stepsAttr) return;
    let steps;
    try {
      steps = JSON.parse(stepsAttr);
    } catch (_) {
      return;
    }
    if (!steps.length) return;

    let overlay = null;
    let tooltip = null;
    let spotlight = null;
    let currentTarget = null;

    function show(index) {
      const step = steps[index];
      const targetEl = document.querySelector(step.target);
      if (!targetEl) return;

      currentTarget = targetEl;
      targetEl.classList.add("cu-tour-target");

      if (!overlay) {
        overlay = document.createElement("div");
        overlay.className = "cu-tour-overlay";
        overlay.style.background = "transparent";
        document.body.appendChild(overlay);

        spotlight = document.createElement("div");
        spotlight.className = "cu-tour-spotlight";
        overlay.appendChild(spotlight);

        tooltip = document.createElement("div");
        tooltip.className = "cu-tour-tooltip";
        document.body.appendChild(tooltip);
      }

      const rect = targetEl.getBoundingClientRect();
      const pad = 8;
      spotlight.style.top = rect.top + window.scrollY - pad + "px";
      spotlight.style.left = rect.left + window.scrollX - pad + "px";
      spotlight.style.width = rect.width + pad * 2 + "px";
      spotlight.style.height = rect.height + pad * 2 + "px";

      const placement = step.placement || "bottom";
      while (tooltip.firstChild) tooltip.removeChild(tooltip.firstChild);

      const titleEl = document.createElement("div");
      titleEl.className = "cu-tour-tooltip-title";
      titleEl.textContent = step.title || "";
      tooltip.appendChild(titleEl);

      if (step.description) {
        const descEl = document.createElement("div");
        descEl.className = "cu-tour-tooltip-description";
        descEl.textContent = step.description;
        tooltip.appendChild(descEl);
      }

      const footer = document.createElement("div");
      footer.className = "cu-tour-tooltip-footer";

      const progress = document.createElement("div");
      progress.className = "cu-tour-tooltip-progress";
      progress.textContent = index + 1 + " / " + steps.length;
      footer.appendChild(progress);

      const actions = document.createElement("div");
      actions.className = "cu-tour-tooltip-actions";

      if (index > 0) {
        const prevBtn = document.createElement("button");
        prevBtn.className = "cu-button cu-button-ghost cu-button-sm";
        prevBtn.textContent = "Back";
        prevBtn.addEventListener("click", function () {
          clearTarget();
          show(index - 1);
        });
        actions.appendChild(prevBtn);
      }

      if (index < steps.length - 1) {
        const nextBtn = document.createElement("button");
        nextBtn.className = "cu-button cu-button-default cu-button-sm";
        nextBtn.textContent = "Next";
        nextBtn.addEventListener("click", function () {
          clearTarget();
          show(index + 1);
        });
        actions.appendChild(nextBtn);
      } else {
        const doneBtn = document.createElement("button");
        doneBtn.className = "cu-button cu-button-default cu-button-sm";
        doneBtn.textContent = "Done";
        doneBtn.addEventListener("click", function () {
          close();
        });
        actions.appendChild(doneBtn);
      }

      footer.appendChild(actions);
      tooltip.appendChild(footer);

      // Position tooltip
      const tRect = tooltip.getBoundingClientRect();
      if (placement === "bottom") {
        tooltip.style.top = rect.bottom + window.scrollY + 12 + "px";
        tooltip.style.left = rect.left + window.scrollX + rect.width / 2 - tRect.width / 2 + "px";
      } else if (placement === "top") {
        tooltip.style.top = rect.top + window.scrollY - tRect.height - 12 + "px";
        tooltip.style.left = rect.left + window.scrollX + rect.width / 2 - tRect.width / 2 + "px";
      } else if (placement === "left") {
        tooltip.style.top = rect.top + window.scrollY + rect.height / 2 - tRect.height / 2 + "px";
        tooltip.style.left = rect.left + window.scrollX - tRect.width - 12 + "px";
      } else {
        tooltip.style.top = rect.top + window.scrollY + rect.height / 2 - tRect.height / 2 + "px";
        tooltip.style.left = rect.right + window.scrollX + 12 + "px";
      }
    }

    function clearTarget() {
      if (currentTarget) {
        currentTarget.classList.remove("cu-tour-target");
        currentTarget = null;
      }
    }

    function close() {
      clearTarget();
      if (overlay && overlay.parentNode) overlay.remove();
      if (tooltip && tooltip.parentNode) tooltip.remove();
      overlay = null;
      tooltip = null;
      spotlight = null;
      ctx.emit("complete");
    }

    // Auto-start if data-cu-tour-auto is present
    if (el.hasAttribute("data-cu-tour-auto")) {
      show(0);
    }

    // Allow programmatic start via el.dispatchEvent(new Event("cu:tour:start"))
    el.addEventListener("cu:tour:start", function () {
      show(0);
    });

    return { start: () => show(0), close: close, suspend: close };
  },
});
