import { genId } from "../core/utils.js";

// ── Date Picker / Calendar helpers ────────────────────────────
export function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + d;
}

export function formatDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return y + "/" + m + "/" + d;
}

export function initCalendar(calendar, onSelect) {
  const header = calendar.querySelector("[data-cu-calendar-title]");
  const prevBtn = calendar.querySelector("[data-cu-calendar-prev]");
  const nextBtn = calendar.querySelector("[data-cu-calendar-next]");
  const grid = calendar.querySelector("[data-cu-calendar-grid]");
  if (!header || !grid) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let selectedDate = calendar._cuSelectedDate || null;
  let minDate = null;
  let maxDate = null;
  const minAttr = calendar.getAttribute("data-cu-calendar-min");
  const maxAttr = calendar.getAttribute("data-cu-calendar-max");
  if (minAttr) {
    const mp = minAttr.split("-");
    minDate = new Date(parseInt(mp[0]), parseInt(mp[1]) - 1, parseInt(mp[2]));
    minDate.setHours(0, 0, 0, 0);
  }
  if (maxAttr) {
    const xp = maxAttr.split("-");
    maxDate = new Date(parseInt(xp[0]), parseInt(xp[1]) - 1, parseInt(xp[2]));
    maxDate.setHours(0, 0, 0, 0);
  }

  // 初始月份與開啟 Date Picker 時相同：範圍內的選取日 → 今天 → 範圍內第一個可選日期，
  // 避免 min / max 不含今天時開在每一天都停用的月份
  const initial = initialDate();
  let currentMonth = initial.getMonth();
  let currentYear = initial.getFullYear();

  // APG grid：月曆是以月份標題命名的 role="grid"，每週一個 role="row"（cu-calendar-week），日期按鈕為 gridcell。
  // grid 讓螢幕閱讀器把方向鍵交給頁面處理（瀏覽模式下一般按鈕收不到方向鍵）；只有一個 Tab 停駐點（roving tabindex）
  grid.setAttribute("role", "grid");
  if (!header.id) header.id = genId("cu-calendar-title");
  if (!grid.hasAttribute("aria-label") && !grid.hasAttribute("aria-labelledby"))
    grid.setAttribute("aria-labelledby", header.id);

  // 月份標題與日期按鈕無障礙名稱（完整日期）的語系，每次重繪時讀取：data-cu-calendar-locale（可放在任一祖先）
  // → 最近祖先的 lang（含 <html lang>）→ en-US（與預設的英文星期列一致）；無效的語系標籤略過
  let dateFormat;
  function resolveLocale() {
    const localeEl = calendar.closest("[data-cu-calendar-locale]");
    const langEl = calendar.closest("[lang]");
    const locales = [
      localeEl && localeEl.getAttribute("data-cu-calendar-locale"),
      langEl && langEl.getAttribute("lang"),
    ];
    for (let i = 0; i < locales.length; i++) {
      if (!locales[i]) continue;
      try {
        new Intl.DateTimeFormat(locales[i]);
        return locales[i];
      } catch (_e) {
        // 無效的語系標籤（RangeError）：改用下一個來源
      }
    }
    return "en-US";
  }

  function inRange(date) {
    return !(minDate && date < minDate) && !(maxDate && date > maxDate);
  }

  /** @returns {Date} 範圍內的選取日 → 今天 → 範圍內第一個可選日期（今天不在 min / max 範圍內時） */
  function initialDate() {
    if (selectedDate && inRange(selectedDate)) return selectedDate;
    return inRange(today) ? today : minDate || maxDate;
  }

  function render() {
    const locale = resolveLocale();
    // en-US 為「March 2026」，zh-TW 為「2026年3月」
    header.textContent = new Intl.DateTimeFormat(locale, { year: "numeric", month: "long" }).format(
      new Date(currentYear, currentMonth, 1),
    );
    dateFormat = new Intl.DateTimeFormat(locale, { weekday: "long", year: "numeric", month: "long", day: "numeric" });

    if (prevBtn) {
      if (minDate) {
        const prevMonth = new Date(currentYear, currentMonth, 0);
        prevBtn.disabled = prevMonth < minDate;
      } else {
        prevBtn.disabled = false;
      }
    }
    if (nextBtn) {
      if (maxDate) {
        const nextMonthFirst = new Date(currentYear, currentMonth + 1, 1);
        nextBtn.disabled = nextMonthFirst > maxDate;
      } else {
        nextBtn.disabled = false;
      }
    }

    grid.innerHTML = "";
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

    const cells = [];
    for (let p = firstDay - 1; p >= 0; p--) {
      cells.push(createDayButton(daysInPrevMonth - p, currentMonth - 1, currentYear, true));
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(createDayButton(d, currentMonth, currentYear, false));
    }
    const totalCells = cells.length;
    const remaining = totalCells <= 35 ? 35 - totalCells : 42 - totalCells;
    for (let n = 1; n <= remaining; n++) {
      cells.push(createDayButton(n, currentMonth + 1, currentYear, true));
    }

    let row;
    for (let c = 0; c < cells.length; c++) {
      if (c % 7 === 0) {
        row = document.createElement("div");
        row.className = "cu-calendar-week";
        row.setAttribute("role", "row");
        grid.appendChild(row);
      }
      row.appendChild(cells[c]);
    }
    setTabStop(
      enabled(findDay(selectedDate)) ||
        enabled(findDay(today)) ||
        grid.querySelector(".cu-calendar-day:not(.cu-calendar-day-outside):not(:disabled)") ||
        grid.querySelector(".cu-calendar-day:not(:disabled)"),
    );
  }

  function createDayButton(day, month, year, isOutside) {
    const date = new Date(year, month, day);
    date.setHours(0, 0, 0, 0);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = day;
    btn._cuDate = date;
    btn.tabIndex = -1;
    btn.setAttribute("role", "gridcell");
    btn.setAttribute("aria-label", dateFormat.format(date));
    const classes = ["cu-calendar-day"];
    const isToday = date.getTime() === today.getTime();
    const isSelected = selectedDate && date.getTime() === selectedDate.getTime();
    if (isOutside) classes.push("cu-calendar-day-outside");
    if (isToday && !isSelected) classes.push("cu-calendar-day-today");
    if (isSelected) classes.push("cu-calendar-day-selected");
    if (isSelected) btn.setAttribute("aria-selected", "true");
    if (isToday) btn.setAttribute("aria-current", "date"); // 選取今天時視覺上只標 selected，語意上仍是今天
    let isDisabled = false;
    if (minDate && date < minDate) isDisabled = true;
    if (maxDate && date > maxDate) isDisabled = true;
    if (isDisabled) {
      classes.push("cu-calendar-day-disabled");
      btn.disabled = true;
    }
    btn.className = classes.join(" ");
    if (!isDisabled) {
      btn.addEventListener("click", function () {
        const hadFocus = document.activeElement === btn;
        selectedDate = date;
        calendar._cuSelectedDate = date;
        if (isOutside) {
          currentMonth = date.getMonth();
          currentYear = date.getFullYear();
        }
        render();
        // render() 會重建所有日期按鈕，把焦點移到新的選取按鈕，鍵盤使用者才能繼續操作
        if (hadFocus) focusDate(date);
        if (onSelect) onSelect(date);
      });
    }
    return btn;
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      currentMonth--;
      if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
      }
      render();
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      currentMonth++;
      if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
      }
      render();
    });
  }

  /** @returns {HTMLButtonElement | null} 目前顯示月份中（不含前後月補位）代表該日期的按鈕 */
  function findDay(date) {
    if (!date) return null;
    const buttons = grid.querySelectorAll(".cu-calendar-day:not(.cu-calendar-day-outside)");
    for (let i = 0; i < buttons.length; i++) {
      if (buttons[i]._cuDate && buttons[i]._cuDate.getTime() === date.getTime())
        return /** @type {HTMLButtonElement} */ (buttons[i]);
    }
    return null;
  }

  function enabled(btn) {
    return btn && !btn.disabled ? btn : null;
  }

  function focusDate(date) {
    const btn = findDay(date);
    if (btn) btn.focus();
  }

  // Roving tabindex：Tab 只停在一個日期（最後取得焦點的日期；重繪後為選取日 → 今天 → 本月第一個可選日期）
  function setTabStop(stop) {
    grid.querySelectorAll(".cu-calendar-day").forEach(function (/** @type {HTMLElement} */ b) {
      b.tabIndex = b === stop ? 0 : -1;
    });
  }
  grid.addEventListener("focusin", function (e) {
    const target = /** @type {HTMLElement} */ (e.target);
    if (target._cuDate) setTabStop(target);
  });

  // APG Date Picker Dialog：開啟時切到並聚焦選取日；沒有選取時為今天，今天不在範圍內時為範圍內第一個可選日期
  calendar._cuFocusInitialDate = function () {
    const target = initialDate();
    currentMonth = target.getMonth();
    currentYear = target.getFullYear();
    render();
    focusDate(target);
  };

  // 以日期計算移動目標（而非按鈕索引），跨月時切換月份；超出 min / max 時停在邊界
  grid.addEventListener("keydown", function (e) {
    const focused = /** @type {HTMLElement} */ (document.activeElement);
    if (!focused || !grid.contains(focused) || !focused._cuDate) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      focused.click();
      return;
    }
    const cur = focused._cuDate;
    const y = cur.getFullYear(),
      m = cur.getMonth(),
      d = cur.getDate();
    let target;
    if (e.key === "ArrowRight") target = new Date(y, m, d + 1);
    else if (e.key === "ArrowLeft") target = new Date(y, m, d - 1);
    else if (e.key === "ArrowDown") target = new Date(y, m, d + 7);
    else if (e.key === "ArrowUp") target = new Date(y, m, d - 7);
    else if (e.key === "Home") target = new Date(y, m, 1);
    else if (e.key === "End") target = new Date(y, m + 1, 0);
    else return;
    e.preventDefault();
    if (minDate && target < minDate) target = minDate;
    if (maxDate && target > maxDate) target = maxDate;
    if (target.getMonth() !== currentMonth || target.getFullYear() !== currentYear) {
      currentMonth = target.getMonth();
      currentYear = target.getFullYear();
      render();
    }
    focusDate(target);
  });

  render();
}
