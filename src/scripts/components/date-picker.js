import { defineComponent } from "../core/component.js";
import { createFloating } from "../core/floating.js";
import { focusWithinOrLost, genId } from "../core/utils.js";
import { toISODate, formatDate, initCalendar } from "./calendar.js";

// ── Calendar（獨立使用）─────────────────────────────────────────
export const calendar = defineComponent({
  name: "calendar",
  selector: "[data-cu-calendar]",
  setup(cal) {
    // Date Picker 內的月曆由 Date Picker 連同 onSelect 一起初始化，這裡只處理獨立 Calendar；
    // 否則同一個月曆會被綁兩次（方向鍵一次移動兩格）
    if (cal.closest("[data-cu-date-picker]")) return;
    initCalendar(cal, null);
  },
});

// ── Date Picker ───────────────────────────────────────────────
export default defineComponent({
  name: "date-picker",
  selector: "[data-cu-date-picker]",
  events: ["open", "close", "change"],
  setup(picker, ctx) {
    const trigger = /** @type {HTMLElement} */ (picker.querySelector("[data-cu-date-picker-trigger]"));
    const content = /** @type {HTMLElement} */ (picker.querySelector("[data-cu-date-picker-content]"));
    const calendar = picker.querySelector("[data-cu-calendar]");
    const valueEl = picker.querySelector("[data-cu-date-picker-value]");
    const hiddenInput = /** @type {HTMLInputElement} */ (picker.querySelector("input[data-cu-date-picker-input]"));
    if (!trigger || !content || !calendar) return;

    content.style.display = "none";
    const floating = createFloating(content, trigger, { offset: 8 });

    // APG Date Picker Dialog：trigger 標示彈出 dialog 與開關狀態；面板為非模態 dialog（點外部 / Escape 關閉，不困住焦點），
    // 以月曆標題（月份）命名
    if (!content.id) content.id = genId("cu-date-picker-content");
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", content.id);
    if (!content.hasAttribute("role")) content.setAttribute("role", "dialog");
    const title = calendar.querySelector("[data-cu-calendar-title]");
    if (title && !content.hasAttribute("aria-label") && !content.hasAttribute("aria-labelledby")) {
      if (!title.id) title.id = genId("cu-calendar-title");
      content.setAttribute("aria-labelledby", title.id);
    }

    // 須在 initCalendar 之前解析預設值，月曆才會開在該月份並標記選取
    if (hiddenInput && hiddenInput.value) {
      const parts = hiddenInput.value.split("-");
      if (parts.length === 3) {
        const initDate = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
        if (!isNaN(initDate.getTime())) {
          if (valueEl) {
            valueEl.textContent = formatDate(initDate);
            valueEl.classList.remove("cu-date-picker-trigger-placeholder");
          }
          calendar._cuSelectedDate = initDate;
        }
      }
    }

    initCalendar(calendar, function (date) {
      const formatted = formatDate(date);
      if (valueEl) {
        valueEl.textContent = formatted;
        valueEl.classList.remove("cu-date-picker-trigger-placeholder");
      }
      if (hiddenInput) {
        hiddenInput.value = toISODate(date);
        // 程式設定 value 不會觸發事件，手動通知表單 / 使用者程式碼
        hiddenInput.dispatchEvent(new Event("change", { bubbles: true }));
      }
      close(true); // 面板已隱藏，焦點移回 trigger 避免遺失
      ctx.emit("change", { value: toISODate(date), date: date });
    });

    function isOpen() {
      return content.style.display !== "none";
    }
    function open() {
      if (isOpen()) return;
      content.style.display = "";
      floating.show();
      trigger.setAttribute("aria-expanded", "true");
      if (calendar._cuFocusInitialDate) calendar._cuFocusInitialDate();
      ctx.emit("open");
    }
    /** @param {boolean} [returnFocus] */
    function close(returnFocus) {
      if (!isOpen()) return;
      floating.hide();
      content.style.display = "none";
      trigger.setAttribute("aria-expanded", "false");
      if (returnFocus) trigger.focus();
      ctx.emit("close");
    }

    // 不阻止冒泡：讓 document 級 handler 關閉其他已開啟的浮層（自身因 contains 判斷不受影響）
    trigger.addEventListener("click", function () {
      if (isOpen()) close();
      else open();
    });

    ctx.on("click", function (e) {
      if (!picker.contains(e.target)) close();
    });
    ctx.on("keydown", function (e) {
      if (e.key === "Escape" && isOpen()) close(focusWithinOrLost(content));
    });

    return {
      open: open,
      close: () => close(),
      toggle: () => (isOpen() ? close() : open()),
      isOpen: isOpen,
      suspend: () => close(),
    };
  },
});
