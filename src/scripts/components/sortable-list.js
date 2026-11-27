import { defineComponent } from "../core/component.js";

// Sortable List
/**
 * Sortable List — drag-and-drop reorderable list.
 *
 * HTML structure:
 *   <div class="cu-sortable-list" data-cu-sortable-list>
 *     <div class="cu-sortable-item" data-cu-sortable-item draggable="true">
 *       <span class="cu-sortable-handle" data-cu-sortable-handle>⠿</span>
 *       <div class="cu-sortable-content">Item 1</div>
 *     </div>
 *   </div>
 */
export default defineComponent({
  name: "sortable-list",
  selector: "[data-cu-sortable-list]",
  events: ["change"],
  // 0.5 前事件名稱為 cu:sortable:change（與 data-cu-sortable-list 不一致），過渡期同時派發
  legacyEvents: { change: "cu:sortable:change" },
  setup(/** @type {HTMLElement} */ el, ctx) {
    let draggedItem = null;
    let placeholder = null;

    function getItems() {
      return Array.from(el.querySelectorAll("[data-cu-sortable-item]"));
    }

    el.addEventListener("dragstart", function (e) {
      const item = /** @type {Element} */ (e.target).closest("[data-cu-sortable-item]");
      if (!item || item.classList.contains("cu-sortable-item-disabled")) {
        e.preventDefault();
        return;
      }
      draggedItem = item;
      setTimeout(function () {
        item.classList.add("cu-sortable-item-dragging");
      }, 0);
      e.dataTransfer.effectAllowed = "move";
    });

    let rafPending = false;
    el.addEventListener("dragover", function (e) {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      if (rafPending) return;
      rafPending = true;
      const clientY = e.clientY;
      requestAnimationFrame(function () {
        rafPending = false;
        if (!draggedItem) return;
        const afterElement = getDragAfterElement(el, clientY);
        if (!placeholder) {
          placeholder = document.createElement("div");
          placeholder.className = "cu-sortable-placeholder";
          placeholder.style.height = draggedItem.offsetHeight + "px";
        }
        if (afterElement) {
          el.insertBefore(placeholder, afterElement);
        } else {
          el.appendChild(placeholder);
        }
      });
    });

    el.addEventListener("dragend", function () {
      if (draggedItem) {
        draggedItem.classList.remove("cu-sortable-item-dragging");
        if (placeholder && placeholder.parentNode) {
          el.insertBefore(draggedItem, placeholder);
          placeholder.remove();
        }
        draggedItem = null;
        placeholder = null;

        ctx.emit("change", {
          order: getItems().map(function (item, i) {
            const content = item.querySelector(".cu-sortable-content");
            return { index: i, text: content ? content.textContent.trim() : "" };
          }),
        });
      }
    });

    el.addEventListener("drop", function (e) {
      e.preventDefault();
    });

    function getDragAfterElement(container, y) {
      const items = Array.from(container.querySelectorAll("[data-cu-sortable-item]:not(.cu-sortable-item-dragging)"));
      return items.reduce(
        function (closest, child) {
          const box = child.getBoundingClientRect();
          const offset = y - box.top - box.height / 2;
          if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
          }
          return closest;
        },
        { offset: Number.NEGATIVE_INFINITY },
      ).element;
    }
  },
});
