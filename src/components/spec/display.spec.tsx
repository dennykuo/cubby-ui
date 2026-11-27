/**
 * display 分類的元件規格（見 src/spec/runtime.ts 與 advanced.spec.tsx 的寫法）。
 */
import {
  Rest,
  Slot,
  UserClass,
  and,
  clamp,
  cond,
  cx,
  defineComponent,
  eq,
  h,
  neq,
  not,
  nullish,
  prop,
  t,
  toggle,
  typed,
  when,
} from "@/spec/runtime";

const FEEDBACK_VARIANTS = ["default", "destructive", "success", "warning", "info"] as const;
const FEEDBACK_IMPORT = 'import type { FeedbackVariant } from "../../types";';

export const Alert = defineComponent({
  name: "Alert",
  blade: "alert",
  props: { variant: typed(prop.enum(FEEDBACK_VARIANTS, "default"), "FeedbackVariant") },
  typeImports: [FEEDBACK_IMPORT],
  render: (p) => (
    <div role="alert" class={cx("cu-alert", t`cu-alert-${p.variant}`, UserClass)} {...Rest}>
      <Slot />
    </div>
  ),
});

export const AlertDialog = defineComponent({
  name: "AlertDialog",
  blade: "alert-dialog",
  props: { size: prop.enum(["sm", "md", "default", "xl", "full"]) },
  render: (p) => (
    <dialog
      class={cx("cu-alert-dialog", cond(and(p.size, neq(p.size, "default")), t`cu-alert-dialog-${p.size}`), UserClass)}
      data-cu-alert-dialog
      {...Rest}
    >
      <Slot />
    </dialog>
  ),
});

export const AspectRatio = defineComponent({
  name: "AspectRatio",
  blade: "aspect-ratio",
  props: { ratio: prop.enum(["16/9", "4/3", "1/1", "21/9", "3/2", "2/3", "9/16", "3/4", "5/4"], "16/9") },
  render: (p) => (
    <div class={cx("cu-aspect-ratio", t`cu-aspect-ratio-${p.ratio}`, UserClass)} {...Rest}>
      <Slot />
    </div>
  ),
});

export const Avatar = defineComponent({
  name: "Avatar",
  blade: "avatar",
  props: { size: prop.enum(["sm", "md", "lg"], "md") },
  render: (p) => (
    <span class={cx("cu-avatar", t`cu-avatar-${p.size}`, UserClass)} {...Rest}>
      <Slot />
    </span>
  ),
});

export const BackToTop = defineComponent({
  name: "BackToTop",
  blade: "back-to-top",
  props: {
    variant: prop.enum(["default", "primary"]),
    size: prop.enum(["sm", "default", "lg"]),
    left: prop.boolean(undefined, "放在起始側角落（LTR 左下、RTL 右下）；預設在結束側"),
    threshold: prop.number(300),
  },
  render: (p) => (
    <button
      class={cx(
        "cu-back-to-top",
        toggle("cu-back-to-top-primary", eq(p.variant, "primary")),
        cond(and(p.size, neq(p.size, "default")), t`cu-back-to-top-${p.size}`),
        toggle("cu-back-to-top-left", p.left),
        UserClass,
      )}
      data-cu-back-to-top
      data-cu-back-to-top-threshold={p.threshold}
      aria-label="Back to top"
      {...Rest}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="m18 15-6-6-6 6" />
      </svg>
    </button>
  ),
});

export const Badge = defineComponent({
  name: "Badge",
  blade: "badge",
  props: {
    variant: prop.enum(
      [
        "default",
        "secondary",
        "outline",
        "destructive",
        "success",
        "warning",
        "info",
        "soft-default",
        "soft-secondary",
        "soft-destructive",
        "soft-success",
        "soft-warning",
        "soft-info",
      ],
      "default",
    ),
    size: prop.enum(["default", "sm", "lg"]),
  },
  render: (p) => (
    <span
      class={cx(
        "cu-badge",
        t`cu-badge-${p.variant}`,
        cond(and(p.size, neq(p.size, "default")), t`cu-badge-${p.size}`),
        UserClass,
      )}
      {...Rest}
    >
      <Slot />
    </span>
  ),
});

export const ButtonGroup = defineComponent({
  name: "ButtonGroup",
  blade: "button-group",
  props: { vertical: prop.boolean(false) },
  render: (p) => (
    <div
      role="group"
      class={cx("cu-button-group", toggle("cu-button-group-vertical", p.vertical), UserClass)}
      {...Rest}
    >
      <Slot />
    </div>
  ),
});

export const Carousel = defineComponent({
  name: "Carousel",
  blade: "carousel",
  props: { multi: prop.enum([2, 3]) },
  render: (p) => (
    <div
      class={cx(
        "cu-carousel",
        toggle("cu-carousel-multi-2", eq(p.multi, 2)),
        toggle("cu-carousel-multi-3", eq(p.multi, 3)),
        UserClass,
      )}
      data-cu-carousel
      {...Rest}
    >
      <Slot />
    </div>
  ),
});

// ── Chart ────────────────────────────────────────────────

export const Chart = defineComponent({
  name: "Chart",
  blade: "chart",
  props: {
    variant: prop.enum(
      ["default", "flat", "ghost"],
      undefined,
      "default：卡片外框 + 淡陰影；flat：無陰影；ghost：無外框與背景（嵌入其他卡片時使用）",
    ),
  },
  render: (p) => (
    <div
      class={cx("cu-chart", cond(and(p.variant, neq(p.variant, "default")), t`cu-chart-${p.variant}`), UserClass)}
      {...Rest}
    >
      <Slot />
    </div>
  ),
});

export const ChartBody = defineComponent({
  name: "ChartBody",
  blade: "chart.body",
  props: { split: prop.boolean(undefined, "繪圖區與圖例並排（pie / donut + 垂直圖例），窄螢幕時上下堆疊") },
  render: (p) => (
    <div class={cx("cu-chart-body", toggle("cu-chart-body-split", p.split), UserClass)} {...Rest}>
      <Slot />
    </div>
  ),
});

export const ChartCanvas = defineComponent({
  name: "ChartCanvas",
  blade: "chart.canvas",
  props: {
    size: prop.enum(
      ["default", "sm", "lg", "square"],
      undefined,
      "繪圖區高度：sm（h-48）/ default（h-64）/ lg（h-80）/ square（pie、donut 用正方形）",
    ),
  },
  render: (p) => (
    <div
      class={cx("cu-chart-canvas", cond(and(p.size, neq(p.size, "default")), t`cu-chart-canvas-${p.size}`), UserClass)}
      {...Rest}
    >
      <Slot />
    </div>
  ),
});

export const ChartLegend = defineComponent({
  name: "ChartLegend",
  blade: "chart.legend",
  props: {
    center: prop.boolean(undefined, "置中排列"),
    vertical: prop.boolean(undefined, "垂直排列（適合放在 pie / donut 旁）"),
  },
  render: (p) => (
    <div
      class={cx(
        "cu-chart-legend",
        toggle("cu-chart-legend-center", p.center),
        toggle("cu-chart-legend-vertical", p.vertical),
        UserClass,
      )}
      {...Rest}
    >
      <Slot />
    </div>
  ),
});

export const ChartLegendItem = defineComponent({
  name: "ChartLegendItem",
  blade: "chart.legend-item",
  props: {
    color: prop.enum(["1", "2", "3", "4", "5"], "1", "系列色彩，對應 --color-chart-1 ~ --color-chart-5"),
    shape: prop.enum(
      ["square", "dot", "line"],
      undefined,
      "色塊形狀：square（長條 / 面積）、dot（散點）、line（折線）",
    ),
  },
  render: (p) => (
    <span class={cx("cu-chart-legend-item", UserClass)} {...Rest}>
      <span
        class={cx(
          "cu-chart-swatch",
          cond(and(p.shape, neq(p.shape, "square")), t`cu-chart-swatch-${p.shape}`),
          t`cu-chart-color-${p.color}`,
        )}
        aria-hidden="true"
      ></span>
      <Slot />
    </span>
  ),
});

// ── AI ───────────────────────────────────────────────────

export const ChatBubble = defineComponent({
  name: "ChatBubble",
  blade: "chat-bubble",
  props: {
    role: prop.enum(["user", "assistant"]),
    variant: prop.enum(["user", "assistant"], undefined, "舊名,建議改用 role;保留以向後相容"),
  },
  render: (p) => (
    <div
      class={cx("cu-chat-bubble", t`cu-chat-bubble-${nullish(p.role, nullish(p.variant, "assistant"))}`, UserClass)}
      {...Rest}
    >
      <Slot />
    </div>
  ),
});

export const ChatBubbleMessage = defineComponent({
  name: "ChatBubbleMessage",
  blade: "chat-bubble.message",
  props: { prose: prop.boolean(false) },
  render: (p) => (
    <div class={cx("cu-chat-bubble-message", toggle("cu-chat-bubble-message-prose", p.prose), UserClass)} {...Rest}>
      <Slot />
    </div>
  ),
});

export const ChatTyping = defineComponent({
  name: "ChatTyping",
  blade: "chat-typing",
  render: () => (
    <div class={cx("cu-chat-typing", UserClass)} {...Rest}>
      <span class="cu-chat-typing-dot"></span>
      <span class="cu-chat-typing-dot"></span>
      <span class="cu-chat-typing-dot"></span>
    </div>
  ),
});

// ── Layout / Basic ───────────────────────────────────────

export const Container = defineComponent({
  name: "Container",
  blade: "container",
  props: { size: prop.enum(["sm", "md", "lg", "xl", "2xl", "prose"]) },
  render: (p) => (
    <div class={cx("cu-container", cond(p.size, t`cu-container-${p.size}`), UserClass)} {...Rest}>
      <Slot />
    </div>
  ),
});

export const CopyButton = defineComponent({
  name: "CopyButton",
  blade: "copy-button",
  doc: "純圖示按鈕請傳 aria-label；可在 slot 放 <span data-cu-copy-label>Copy</span> 顯示文字",
  props: {
    value: prop.string(undefined, "要複製的文字（data-cu-copy）"),
    target: prop.string(undefined, "改為複製目標元素的內容：CSS selector（data-cu-copy-target）"),
    variant: prop.enum(["default", "outline"]),
    size: prop.enum(["default", "sm", "lg"]),
  },
  render: (p) => (
    <button
      type="button"
      data-cu-copy={p.value}
      data-cu-copy-target={p.target}
      class={cx(
        "cu-copy-button",
        cond(and(p.variant, neq(p.variant, "default")), t`cu-copy-button-${p.variant}`),
        cond(and(p.size, neq(p.size, "default")), t`cu-copy-button-${p.size}`),
        UserClass,
      )}
      {...Rest}
    >
      <svg
        class="cu-copy-button-icon"
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
        <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
      </svg>
      <svg
        class="cu-copy-button-check"
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
      <Slot />
    </button>
  ),
});

// ── Content ──────────────────────────────────────────────

export const Countdown = defineComponent({
  name: "Countdown",
  blade: "countdown",
  props: {
    size: prop.enum(["sm", "default", "lg"]),
    variant: prop.enum(["default", "flush"]),
  },
  render: (p) => (
    <div
      class={cx(
        "cu-countdown",
        cond(and(p.size, neq(p.size, "default")), t`cu-countdown-${p.size}`),
        toggle("cu-countdown-flush", eq(p.variant, "flush")),
        UserClass,
      )}
      data-cu-countdown
      {...Rest}
    >
      <Slot />
    </div>
  ),
});

export const DiffViewer = defineComponent({
  name: "DiffViewer",
  blade: "diff-viewer",
  props: { sideBySide: prop.boolean() },
  render: (p) => (
    <div class={cx("cu-diff-viewer", toggle("cu-diff-viewer-side-by-side", p.sideBySide), UserClass)} {...Rest}>
      <Slot />
    </div>
  ),
});

export const ImageCompare = defineComponent({
  name: "ImageCompare",
  blade: "image-compare",
  props: { vertical: prop.boolean() },
  render: (p) => (
    <div
      class={cx("cu-image-compare", toggle("cu-image-compare-vertical", p.vertical), UserClass)}
      data-cu-image-compare
      {...Rest}
    >
      <Slot />
    </div>
  ),
});

export const Kanban = defineComponent({
  name: "Kanban",
  blade: "kanban",
  props: { compact: prop.boolean() },
  render: (p) => (
    <div class={cx("cu-kanban", toggle("cu-kanban-compact", p.compact), UserClass)} data-cu-kanban {...Rest}>
      <Slot />
    </div>
  ),
});

// ── Feedback ─────────────────────────────────────────────

export const Notification = defineComponent({
  name: "Notification",
  blade: "notification",
  props: {
    variant: typed(prop.enum(FEEDBACK_VARIANTS), "FeedbackVariant"),
    unread: prop.boolean(),
  },
  typeImports: [FEEDBACK_IMPORT],
  render: (p) => (
    <div
      class={cx(
        "cu-notification",
        cond(and(p.variant, neq(p.variant, "default")), t`cu-notification-${p.variant}`),
        toggle("cu-notification-unread", p.unread),
        UserClass,
      )}
      {...Rest}
    >
      <Slot />
    </div>
  ),
});

export const Paragraph = defineComponent({
  name: "Paragraph",
  blade: "paragraph",
  props: { variant: prop.enum(["default", "lead"], "default") },
  render: (p) => (
    <p class={cx("cu-p", toggle("cu-p-lead", eq(p.variant, "lead")), UserClass)} {...Rest}>
      <Slot />
    </p>
  ),
});

export const Progress = defineComponent({
  name: "Progress",
  blade: "progress",
  props: { value: prop.number(0) },
  render: (p) => {
    const clamped = clamp(p.value, 0, 100);
    return (
      <div
        class={cx("cu-progress", UserClass)}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin="0"
        aria-valuemax="100"
        {...Rest}
      >
        <div class="cu-progress-bar" style={t`width: ${clamped}%`}></div>
      </div>
    );
  },
});

// ── Resizable / Scroll Area / Separator ──────────────────

export const Resizable = defineComponent({
  name: "Resizable",
  blade: "resizable",
  props: { vertical: prop.boolean() },
  render: (p) => (
    <div class={cx("cu-resizable", toggle("cu-resizable-vertical", p.vertical), UserClass)} data-cu-resizable {...Rest}>
      <Slot />
    </div>
  ),
});

export const ResizableHandle = defineComponent({
  name: "ResizableHandle",
  blade: "resizable.handle",
  render: () => (
    <div
      class={cx("cu-resizable-handle", UserClass)}
      data-cu-resizable-handle
      role="separator"
      tabindex="0"
      {...Rest}
    ></div>
  ),
});

export const ScrollArea = defineComponent({
  name: "ScrollArea",
  blade: "scroll-area",
  props: { horizontal: prop.boolean(false) },
  render: (p) => (
    <div class={cx("cu-scroll-area", toggle("cu-scroll-area-horizontal", p.horizontal), UserClass)} {...Rest}>
      <Slot />
    </div>
  ),
});

export const Separator = defineComponent({
  name: "Separator",
  blade: "separator",
  props: { orientation: prop.enum(["horizontal", "vertical"], "horizontal") },
  render: (p) => (
    <div
      role="separator"
      aria-orientation={p.orientation}
      class={cx("cu-separator", t`cu-separator-${p.orientation}`, UserClass)}
      {...Rest}
    ></div>
  ),
});

export const Skeleton = defineComponent({
  name: "Skeleton",
  blade: "skeleton",
  props: {
    animation: prop.enum(["pulse", "shimmer"]),
    shape: prop.enum(["default", "circle", "text"]),
  },
  render: (p) => (
    <div
      class={cx(
        cond(eq(p.animation, "shimmer"), "cu-skeleton-shimmer", "cu-skeleton"),
        cond(and(p.shape, neq(p.shape, "default")), t`cu-skeleton-${p.shape}`),
        UserClass,
      )}
      {...Rest}
    ></div>
  ),
});

// ── Sortable List ────────────────────────────────────────

export const SortableItem = defineComponent({
  name: "SortableItem",
  blade: "sortable.item",
  props: { disabled: prop.boolean() },
  render: (p) => (
    <div
      class={cx("cu-sortable-item", toggle("cu-sortable-item-disabled", p.disabled), UserClass)}
      draggable={cond(not(p.disabled), "true", "false")}
      data-cu-sortable-item
      {...Rest}
    >
      <span class="cu-sortable-handle" data-cu-sortable-handle>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="9" cy="5" r="1" />
          <circle cx="9" cy="12" r="1" />
          <circle cx="9" cy="19" r="1" />
          <circle cx="15" cy="5" r="1" />
          <circle cx="15" cy="12" r="1" />
          <circle cx="15" cy="19" r="1" />
        </svg>
      </span>
      <div class="cu-sortable-content">
        <Slot />
      </div>
    </div>
  ),
});

export const SortableList = defineComponent({
  name: "SortableList",
  blade: "sortable.list",
  props: { variant: prop.enum(["default", "bordered", "compact"]) },
  render: (p) => (
    <div
      class={cx(
        "cu-sortable-list",
        cond(and(p.variant, neq(p.variant, "default")), t`cu-sortable-list-${p.variant}`),
        UserClass,
      )}
      data-cu-sortable-list
      {...Rest}
    >
      <Slot />
    </div>
  ),
});

// ── Spinner / Stat / Timeline ────────────────────────────

export const Spinner = defineComponent({
  name: "Spinner",
  blade: "spinner",
  props: {
    size: prop.enum(["sm", "md", "lg"], "md"),
    color: prop.enum(["primary", "secondary", "destructive", "success", "warning", "info", "muted"]),
  },
  render: (p) => (
    <span
      class={cx("cu-spinner", t`cu-spinner-${p.size}`, cond(p.color, t`cu-spinner-${p.color}`), UserClass)}
      role="status"
      aria-label="Loading"
      {...Rest}
    ></span>
  ),
});

export const StatTrend = defineComponent({
  name: "StatTrend",
  blade: "stat.trend",
  props: { direction: prop.enum(["up", "down"], "up") },
  render: (p) => (
    <span class={cx("cu-stat-trend", t`cu-stat-trend-${p.direction}`, UserClass)} {...Rest}>
      {when(
        eq(p.direction, "up"),
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="m18 15-6-6-6 6" />
        </svg>,
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>,
      )}
      <Slot />
    </span>
  ),
});

export const TimelineDot = defineComponent({
  name: "TimelineDot",
  blade: "timeline.dot",
  props: { color: prop.enum(["primary", "success", "destructive", "warning", "info", "muted"]) },
  render: (p) => (
    <div class={cx("cu-timeline-dot", cond(p.color, t`cu-timeline-dot-${p.color}`), UserClass)} {...Rest}>
      <Slot />
    </div>
  ),
});

// ── Toast ────────────────────────────────────────────────

export const Toast = defineComponent({
  name: "Toast",
  blade: "toast",
  props: { variant: typed(prop.enum(FEEDBACK_VARIANTS, "default"), "FeedbackVariant") },
  typeImports: [FEEDBACK_IMPORT],
  render: (p) => (
    <div class={cx("cu-toast", t`cu-toast-${p.variant}`, UserClass)} {...Rest}>
      <Slot />
    </div>
  ),
});

export const ToastClose = defineComponent({
  name: "ToastClose",
  blade: "toast.close",
  render: () => (
    <button class={cx("cu-toast-close", UserClass)} aria-label="Close" {...Rest}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </svg>
    </button>
  ),
});

export const ToastContainer = defineComponent({
  name: "ToastContainer",
  blade: "toast.container",
  props: { position: prop.enum(["bottom-right", "bottom-left", "top-right", "top-left"], "bottom-right") },
  render: (p) => (
    <div class={cx("cu-toast-container", t`cu-toast-container-${p.position}`, UserClass)} {...Rest}>
      <Slot />
    </div>
  ),
});
