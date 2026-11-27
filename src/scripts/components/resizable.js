import { defineComponent } from "../core/component.js";
// ── Resizable Panels ─────────────────────────────────────────
export default defineComponent({
  name: "resizable",
  selector: "[data-cu-resizable]",
  setup(container) {
    const panels = Array.from(
      /** @type {NodeListOf<HTMLElement>} */ (container.querySelectorAll(":scope > [data-cu-resizable-panel]")),
    );
    const handles = Array.from(
      /** @type {NodeListOf<HTMLElement>} */ (container.querySelectorAll(":scope > [data-cu-resizable-handle]")),
    );
    const isVertical = container.classList.contains("cu-resizable-vertical");

    if (panels.length < 2 || handles.length < 1) return;

    const defaultSize = 100 / panels.length;
    panels.forEach(function (panel) {
      if (!panel.style.flexGrow || panel.style.flexGrow === "0") {
        panel.style.flexGrow = String(defaultSize);
      }
    });

    function applyConstraints(panel, value, total) {
      const minSize = parseFloat(panel.dataset.cuMinSize);
      const maxSize = parseFloat(panel.dataset.cuMaxSize);
      if (!isNaN(minSize)) {
        const minGrow = (minSize / 100) * total;
        if (value < minGrow) value = minGrow;
      }
      if (!isNaN(maxSize)) {
        const maxGrow = (maxSize / 100) * total;
        if (value > maxGrow) value = maxGrow;
      }
      if (value < 0) value = 0;
      return value;
    }

    function startResize(startX, startY, handle, handleIndex) {
      const prevPanel = panels[handleIndex];
      const nextPanel = panels[handleIndex + 1];
      if (!prevPanel || !nextPanel) return;

      const containerRect = container.getBoundingClientRect();
      const containerSize = isVertical ? containerRect.height : containerRect.width;
      let totalHandleSize = 0;
      handles.forEach(function (h) {
        totalHandleSize += isVertical ? h.offsetHeight : h.offsetWidth;
      });
      const availableSize = containerSize - totalHandleSize;
      if (availableSize <= 0) return;

      const startPos = isVertical ? startY : startX;
      const prevGrow = parseFloat(prevPanel.style.flexGrow) || defaultSize;
      const nextGrow = parseFloat(nextPanel.style.flexGrow) || defaultSize;
      const totalGrow = prevGrow + nextGrow;
      let allGrow = 0;
      panels.forEach(function (p) {
        allGrow += parseFloat(p.style.flexGrow) || defaultSize;
      });

      handle.setAttribute("data-cu-resizing", "");
      document.body.style.cursor = isVertical ? "row-resize" : "col-resize";
      document.body.style.userSelect = "none";
      document.body.style.webkitUserSelect = "none";

      function onMove(clientX, clientY) {
        const currentPos = isVertical ? clientY : clientX;
        const delta = currentPos - startPos;
        const deltaGrow = (delta / availableSize) * allGrow;
        let newPrevGrow = applyConstraints(prevPanel, prevGrow + deltaGrow, totalGrow);
        let newNextGrow = totalGrow - newPrevGrow;
        newNextGrow = applyConstraints(nextPanel, newNextGrow, totalGrow);
        newPrevGrow = totalGrow - newNextGrow;
        prevPanel.style.flexGrow = String(newPrevGrow);
        nextPanel.style.flexGrow = String(newNextGrow);
      }

      function onMouseMove(e) {
        onMove(e.clientX, e.clientY);
      }
      function onTouchMove(e) {
        if (e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
      }
      function onEnd() {
        handle.removeAttribute("data-cu-resizing");
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
        document.body.style.webkitUserSelect = "";
        document.removeEventListener("mousemove", onMouseMove);
        document.removeEventListener("mouseup", onEnd);
        document.removeEventListener("touchmove", onTouchMove);
        document.removeEventListener("touchend", onEnd);
      }

      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onEnd);
      document.addEventListener("touchmove", onTouchMove, { passive: false });
      document.addEventListener("touchend", onEnd);
    }

    handles.forEach(function (handle, i) {
      handle.addEventListener("mousedown", function (e) {
        e.preventDefault();
        startResize(e.clientX, e.clientY, handle, i);
      });
      handle.addEventListener(
        "touchstart",
        function (e) {
          if (e.touches.length !== 1) return;
          e.preventDefault();
          startResize(e.touches[0].clientX, e.touches[0].clientY, handle, i);
        },
        { passive: false },
      );

      handle.addEventListener("keydown", function (e) {
        const step = 5;
        let delta = 0;
        if (!isVertical && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
          delta = e.key === "ArrowLeft" ? -step : step;
        } else if (isVertical && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
          delta = e.key === "ArrowUp" ? -step : step;
        }
        if (delta === 0) return;
        e.preventDefault();
        const prevPanel = panels[i];
        const nextPanel = panels[i + 1];
        if (!prevPanel || !nextPanel) return;
        const prevGrow = parseFloat(prevPanel.style.flexGrow) || defaultSize;
        const nextGrow = parseFloat(nextPanel.style.flexGrow) || defaultSize;
        const total = prevGrow + nextGrow;
        let newPrev = applyConstraints(prevPanel, prevGrow + delta, total);
        let newNext = total - newPrev;
        newNext = applyConstraints(nextPanel, newNext, total);
        newPrev = total - newNext;
        prevPanel.style.flexGrow = String(newPrev);
        nextPanel.style.flexGrow = String(newNext);
      });
    });
  },
});
