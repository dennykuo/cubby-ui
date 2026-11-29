/**
 * 浮層面板（Dropdown、Menubar、Popover、Combobox / Multi Select、Date Picker、Hover Card）共用：
 * 以 Popover API（`popover="manual"`）放進 top layer，不會被祖先的 `overflow` 裁切（例如表格的
 * overflow-x-auto、可捲動的 Dialog），再依 anchor 位置定位；空間不足時翻到另一側、超出視窗時位移貼齊。
 *
 * 開關（點外部、Escape）仍由各元件自行處理；這裡只負責顯示層級與位置。不支援 Popover API 的環境
 * 保留原本的 CSS absolute 定位。
 */

const SUPPORTS_POPOVER = typeof HTMLElement !== "undefined" && typeof HTMLElement.prototype.showPopover === "function";
/** 與視窗邊緣保留的距離（px） */
const VIEWPORT_MARGIN = 4;

/**
 * @typedef {object} FloatingOptions
 * @property {"bottom" | "top"} [side] 偏好的一側（預設 bottom；面板的 `data-cu-placement` 優先）
 * @property {"start" | "end"} [align] 對齊 anchor 的起點或終點（RTL 時左右對調）
 * @property {number} [offset] 與 anchor 的距離（px）
 * @property {boolean} [matchWidth] 面板寬度等於 anchor（Combobox / Multi Select 的選項清單）
 */

/**
 * 解析偏好位置：面板的 `data-cu-placement`（`top` / `bottom` / `top-end` / `bottom-end` / `top-start` / `bottom-start`）
 * 優先；其次相容既有寫法（`*-content-top` class、`bottom-full` 工具類別）。
 * @param {HTMLElement} panel
 * @param {FloatingOptions} options
 */
function resolvePlacement(panel, options) {
  let side = options.side || "bottom";
  let align = options.align || "start";
  const attr = panel.getAttribute("data-cu-placement");
  if (attr) {
    const [s, a] = attr.split("-");
    if (s === "top" || s === "bottom") side = s;
    if (a === "start" || a === "end") align = a;
  } else if (/(^|\s)(\S+-content-top|bottom-full)(\s|$)/.test(panel.className)) {
    side = "top";
  }
  return { side, align };
}

/**
 * 依 anchor 定位面板（fixed，視窗座標）。
 * @param {HTMLElement} panel
 * @param {Element} anchor
 * @param {FloatingOptions} [options]
 */
export function positionFloating(panel, anchor, options = {}) {
  const { side, align } = resolvePlacement(panel, options);
  const offset = options.offset == null ? 4 : options.offset;
  const a = anchor.getBoundingClientRect();
  const s = panel.style;
  s.position = "fixed";
  s.margin = "0";
  s.right = "auto";
  s.bottom = "auto";
  if (options.matchWidth) {
    s.boxSizing = "border-box";
    s.width = a.width + "px";
  }
  s.top = "0px";
  s.left = "0px";
  // 以版面尺寸計算（不受開啟動畫的 transform 縮放影響）
  const p = { width: panel.offsetWidth, height: panel.offsetHeight };
  const vw = document.documentElement.clientWidth;
  const vh = document.documentElement.clientHeight;

  const below = vh - a.bottom - offset - VIEWPORT_MARGIN;
  const above = a.top - offset - VIEWPORT_MARGIN;
  let actual = side;
  if (side === "bottom" && p.height > below && above > below) actual = "top";
  else if (side === "top" && p.height > above && below > above) actual = "bottom";
  let top = actual === "bottom" ? a.bottom + offset : a.top - offset - p.height;
  top = Math.max(VIEWPORT_MARGIN, Math.min(top, vh - p.height - VIEWPORT_MARGIN));

  const rtl = getComputedStyle(anchor).direction === "rtl";
  const alignEnd = (align === "end") !== rtl;
  let left = alignEnd ? a.right - p.width : a.left;
  left = Math.max(VIEWPORT_MARGIN, Math.min(left, vw - p.width - VIEWPORT_MARGIN));

  s.top = top + "px";
  s.left = left + "px";
  panel.setAttribute("data-cu-side", actual);
}

/**
 * 建立浮層控制：show() 放進 top layer 並定位，開啟期間捲動 / 縮放視窗，或 anchor / 面板尺寸改變時重新定位；
 * hide() 移出 top layer。
 * 面板的 `hidden` 屬性（或 display）仍由呼叫端切換，show() 需在面板可見後呼叫。
 * @param {HTMLElement} panel
 * @param {Element | (() => Element)} anchor anchor 元素，或回傳 anchor 的函式（Menubar 依目前選單決定）
 * @param {FloatingOptions} [options]
 */
export function createFloating(panel, anchor, options = {}) {
  if (SUPPORTS_POPOVER && !panel.hasAttribute("popover")) panel.setAttribute("popover", "manual");
  /** @type {(() => void) | null} */
  let stop = null;
  let frame = 0;
  const getAnchor = () => (typeof anchor === "function" ? anchor() : anchor);

  function update() {
    if (!SUPPORTS_POPOVER) return;
    // 面板已被移出文件（例如 SPA 換頁）：停止監聽
    if (!panel.isConnected) {
      if (stop) stop();
      stop = null;
      return;
    }
    positionFloating(panel, getAnchor(), options);
  }
  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(function () {
      frame = 0;
      update();
    });
  }

  return {
    show: function () {
      if (!SUPPORTS_POPOVER) return;
      if (!panel.matches(":popover-open")) panel.showPopover();
      update();
      if (!stop) {
        window.addEventListener("scroll", schedule, { capture: true, passive: true });
        window.addEventListener("resize", schedule, { passive: true });
        // anchor 或面板尺寸改變時也要重新定位：例如 Multi Select 標籤換行使外框變高（面板會蓋住新的一行）、
        // 翻到上方的 Combobox 篩選後清單變矮（底緣會離開 trigger）。排到下一個 frame，避免在 callback 內
        // 改面板寬度（matchWidth）觸發 ResizeObserver loop 錯誤
        const resize = new ResizeObserver(schedule);
        resize.observe(getAnchor(), { box: "border-box" });
        resize.observe(panel, { box: "border-box" });
        stop = function () {
          window.removeEventListener("scroll", schedule, { capture: true });
          window.removeEventListener("resize", schedule);
          resize.disconnect();
          if (frame) cancelAnimationFrame(frame);
          frame = 0;
        };
      }
    },
    hide: function () {
      if (stop) stop();
      stop = null;
      if (SUPPORTS_POPOVER && panel.matches(":popover-open")) panel.hidePopover();
    },
    update: update,
  };
}
