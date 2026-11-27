/**
 * navigation 分類的元件規格（見 src/spec/runtime.ts 與 advanced.spec.tsx 的寫法）。
 *
 * 這裡只 export 元件規格（index.ts 以 Object.values 收集），共用 helper 不 export。
 */
import {
  Rest,
  Slot,
  UserClass,
  and,
  cond,
  cx,
  defineComponent,
  eq,
  h,
  neq,
  prop,
  required,
  t,
  toggle,
  when,
} from "@/spec/runtime";

const BREAKPOINTS = ["sm", "md", "lg", "xl", "always"] as const;

// ── 共用 ─────────────────────────────────────────────────

/** 線條圖示（lucide）：currentColor 描邊，預設 16px */
const icon = (children: unknown, size = 16, extra: Record<string, unknown> = {}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    {...extra}
  >
    {children}
  </svg>
);
const chevronDown = () => icon(<path d="m6 9 6 6 6-6" />);
const chevronRight = () => icon(<path d="m9 18 6-6-6-6" />);
const chevronLeft = () => icon(<path d="m15 18-6-6 6-6" />);
const closeIcon = () => icon([<path d="M18 6 6 18" />, <path d="m6 6 12 12" />]);

/** 沒有內容的元素（分隔線）：`<div class="基礎 class + 使用者 class" 靜態屬性 {...rest}></div>` */
const bare = (name: string, blade: string, cls: string, attrs: Record<string, string | true> = {}) =>
  defineComponent({
    name,
    blade,
    render: () => <div class={cx(cls, UserClass)} {...attrs} {...Rest}></div>,
  });

/** `<details>` 的 summary 觸發器（Accordion / Collapsible）：內容後接展開箭頭 */
const disclosureTrigger = (name: string, blade: string, cls: string) =>
  defineComponent({
    name,
    blade,
    render: () => (
      <summary class={cx(cls, UserClass)} {...Rest}>
        <Slot />
        {chevronDown()}
      </summary>
    ),
  });

/** Dialog / Drawer 的關閉按鈕：預設內容為 X 圖示 + sr-only 文字 */
const closeFallback = () => (
  <Slot>
    {closeIcon()}
    <span class="sr-only">Close</span>
  </Slot>
);

// ── Accordion / Collapsible ──────────────────────────────

export const AccordionTrigger = disclosureTrigger("AccordionTrigger", "accordion.trigger", "cu-accordion-trigger");
export const CollapsibleTrigger = disclosureTrigger(
  "CollapsibleTrigger",
  "collapsible.trigger",
  "cu-collapsible-trigger",
);

// ── Breadcrumb ───────────────────────────────────────────

export const Breadcrumb = defineComponent({
  name: "Breadcrumb",
  blade: "breadcrumb",
  render: () => (
    <nav aria-label="Breadcrumb" {...Rest}>
      <ol class={cx("cu-breadcrumb", UserClass)}>
        <Slot />
      </ol>
    </nav>
  ),
});

export const BreadcrumbCurrent = defineComponent({
  name: "BreadcrumbCurrent",
  blade: "breadcrumb.current",
  render: () => (
    <li class={cx("cu-breadcrumb-item", UserClass)} {...Rest}>
      <span class="cu-breadcrumb-current" aria-current="page">
        <Slot />
      </span>
    </li>
  ),
});

export const BreadcrumbSeparator = defineComponent({
  name: "BreadcrumbSeparator",
  blade: "breadcrumb.separator",
  render: () => (
    <li role="presentation" aria-hidden="true" class={cx("cu-breadcrumb-separator", UserClass)} {...Rest}>
      <Slot>{chevronRight()}</Slot>
    </li>
  ),
});

// ── Command Palette ──────────────────────────────────────

export const CommandPalette = defineComponent({
  name: "CommandPalette",
  blade: "command-palette",
  props: { id: prop.string() },
  render: (p) => (
    <dialog id={p.id} class={cx("cu-command", UserClass)} data-cu-command {...Rest}>
      <Slot />
    </dialog>
  ),
});

export const CommandPaletteGroup = defineComponent({
  name: "CommandPaletteGroup",
  blade: "command-palette.group",
  props: { heading: prop.string() },
  render: (p) => (
    <div class={cx("cu-command-group", UserClass)} data-cu-command-group {...Rest}>
      {when(p.heading, <div class="cu-command-group-heading">{p.heading}</div>)}
      <Slot />
    </div>
  ),
});

export const CommandPaletteInput = defineComponent({
  name: "CommandPaletteInput",
  blade: "command-palette.input",
  props: { placeholder: prop.string("Type a command or search...") },
  render: (p) => (
    <div class="cu-command-input-wrapper">
      {icon([<circle cx="11" cy="11" r="8" />, <path d="m21 21-4.3-4.3" />], 16, { class: "cu-command-input-icon" })}
      <input
        type="text"
        class={cx("cu-command-input", UserClass)}
        placeholder={p.placeholder}
        data-cu-command-input
        {...Rest}
      />
    </div>
  ),
});

export const CommandPaletteItem = defineComponent({
  name: "CommandPaletteItem",
  blade: "command-palette.item",
  props: { value: prop.string() },
  render: (p) => (
    <div class={cx("cu-command-item", UserClass)} data-cu-command-item data-cu-command-value={p.value} {...Rest}>
      <Slot />
    </div>
  ),
});

export const CommandPaletteSeparator = bare(
  "CommandPaletteSeparator",
  "command-palette.separator",
  "cu-command-separator",
  {
    "data-cu-command-separator": true,
  },
);

// ── Dialog / Drawer ──────────────────────────────────────

export const Dialog = defineComponent({
  name: "Dialog",
  blade: "dialog",
  props: { size: prop.enum(["sm", "md", "default", "xl", "full"]) },
  render: (p) => (
    <dialog
      class={cx("cu-dialog", cond(and(p.size, neq(p.size, "default")), t`cu-dialog-${p.size}`), UserClass)}
      data-cu-dialog
      {...Rest}
    >
      <Slot />
    </dialog>
  ),
});

export const DialogClose = defineComponent({
  name: "DialogClose",
  blade: "dialog.close",
  render: () => (
    <button class={cx("cu-dialog-close", UserClass)} {...Rest} data-cu-dialog-close>
      {closeFallback()}
    </button>
  ),
});

export const Drawer = defineComponent({
  name: "Drawer",
  blade: "drawer",
  props: { side: prop.enum(["right", "left", "top", "bottom"], "right") },
  render: (p) => (
    <dialog class={cx("cu-drawer", t`cu-drawer-${p.side}`, UserClass)} data-cu-drawer {...Rest}>
      <Slot />
    </dialog>
  ),
});

export const DrawerClose = defineComponent({
  name: "DrawerClose",
  blade: "drawer.close",
  render: () => (
    <button class={cx("cu-drawer-close", UserClass)} data-cu-drawer-close {...Rest}>
      {closeFallback()}
    </button>
  ),
});

// ── Dropdown / Menubar ───────────────────────────────────

export const DropdownSeparator = bare("DropdownSeparator", "dropdown.separator", "cu-dropdown-separator");

// Menubar 沒有選單項目的方向鍵導覽，項目必須是 <button> 才能以 Tab / Enter 操作
export const MenubarItem = defineComponent({
  name: "MenubarItem",
  blade: "menubar.item",
  props: { disabled: prop.boolean(false), inset: prop.boolean(false) },
  render: (p) => (
    <button
      type="button"
      disabled={p.disabled}
      class={cx(
        "cu-menubar-item",
        toggle("cu-menubar-item-disabled", p.disabled),
        toggle("cu-menubar-item-inset", p.inset),
        UserClass,
      )}
      {...Rest}
    >
      <Slot />
    </button>
  ),
});

export const MenubarSeparator = bare("MenubarSeparator", "menubar.separator", "cu-menubar-separator");

// ── Header ───────────────────────────────────────────────

export const HeaderMobileToggle = defineComponent({
  name: "HeaderMobileToggle",
  blade: "header.mobile-toggle",
  props: {
    target: required(prop.string()),
    label: prop.string("Open menu"),
    breakpoint: prop.enum(BREAKPOINTS, "md"),
  },
  render: (p) => (
    <button
      data-cu-mobile-nav-trigger={p.target}
      class={cx(
        "cu-button cu-button-ghost cu-button-icon-sm",
        toggle(t`cu-header-mobile-toggle-${p.breakpoint}`, neq(p.breakpoint, "always")),
        UserClass,
      )}
      aria-label={p.label}
      aria-expanded="false"
      {...Rest}
    >
      <Slot>
        {icon(
          [
            <line x1="4" x2="20" y1="12" y2="12" />,
            <line x1="4" x2="20" y1="6" y2="6" />,
            <line x1="4" x2="20" y1="18" y2="18" />,
          ],
          18,
        )}
      </Slot>
    </button>
  ),
});

export const HeaderNav = defineComponent({
  name: "HeaderNav",
  blade: "header.nav",
  props: { start: prop.boolean(), end: prop.boolean(), breakpoint: prop.enum(BREAKPOINTS, "md") },
  render: (p) => (
    <div
      class={cx(
        "cu-header-nav",
        toggle(t`cu-header-nav-${p.breakpoint}`, neq(p.breakpoint, "always")),
        toggle("cu-header-nav-start", p.start),
        toggle("cu-header-nav-end", p.end),
        UserClass,
      )}
      {...Rest}
    >
      <Slot />
    </div>
  ),
});

// ── Nav ──────────────────────────────────────────────────

export const Nav = defineComponent({
  name: "Nav",
  blade: "nav",
  props: { vertical: prop.boolean(false) },
  render: (p) => (
    <nav class={cx("cu-nav", toggle("cu-nav-vertical", p.vertical), UserClass)} {...Rest}>
      <Slot />
    </nav>
  ),
});

export const NavItem = defineComponent({
  name: "NavItem",
  blade: "nav.item",
  props: { active: prop.boolean(false), disabled: prop.boolean(false) },
  render: (p) => (
    <a
      class={cx(
        "cu-nav-item",
        toggle("cu-nav-item-active", p.active),
        toggle("cu-nav-item-disabled", p.disabled),
        UserClass,
      )}
      aria-disabled={cond(p.disabled, true)}
      {...Rest}
    >
      <Slot />
    </a>
  ),
});

// ── Pagination ───────────────────────────────────────────

export const Pagination = defineComponent({
  name: "Pagination",
  blade: "pagination",
  render: () => (
    <nav aria-label="Pagination" {...Rest}>
      <ul class={cx("cu-pagination", UserClass)}>
        <Slot />
      </ul>
    </nav>
  ),
});

export const PaginationEllipsis = defineComponent({
  name: "PaginationEllipsis",
  blade: "pagination.ellipsis",
  render: () => (
    <li>
      <span class={cx("cu-pagination-ellipsis", UserClass)} {...Rest}>
        {icon([<circle cx="12" cy="12" r="1" />, <circle cx="19" cy="12" r="1" />, <circle cx="5" cy="12" r="1" />])}
        <span class="sr-only">More pages</span>
      </span>
    </li>
  ),
});

export const PaginationItem = defineComponent({
  name: "PaginationItem",
  blade: "pagination.item",
  props: { active: prop.boolean(false) },
  render: (p) => (
    <li>
      <a
        class={cx("cu-pagination-item", toggle("cu-pagination-item-active", p.active), UserClass)}
        {...Rest}
        aria-current={cond(p.active, "page")}
      >
        <Slot />
      </a>
    </li>
  ),
});

/** 上一頁 / 下一頁：`<li><a class aria-label {...rest}>箭頭</a></li>`（沒有 slot） */
const paginationArrow = (name: string, blade: string, cls: string, label: string, arrow: () => unknown) =>
  defineComponent({
    name,
    blade,
    render: () => (
      <li>
        <a class={cx(cls, UserClass)} aria-label={label} {...Rest}>
          {arrow()}
        </a>
      </li>
    ),
  });

export const PaginationNext = paginationArrow(
  "PaginationNext",
  "pagination.next",
  "cu-pagination-next",
  "Go to next page",
  chevronRight,
);
export const PaginationPrev = paginationArrow(
  "PaginationPrev",
  "pagination.prev",
  "cu-pagination-prev",
  "Go to previous page",
  chevronLeft,
);

// ── Sidebar ──────────────────────────────────────────────

export const SidebarItem = defineComponent({
  name: "SidebarItem",
  blade: "sidebar.item",
  props: { active: prop.boolean(false) },
  render: (p) => (
    <a class={cx("cu-sidebar-item", toggle("cu-sidebar-item-active", p.active), UserClass)} {...Rest}>
      <Slot />
    </a>
  ),
});

export const SidebarSeparator = bare("SidebarSeparator", "sidebar.separator", "cu-sidebar-separator");

// ── Speed Dial ───────────────────────────────────────────

export const SpeedDial = defineComponent({
  name: "SpeedDial",
  blade: "speed-dial",
  props: {
    position: prop.enum(["bottom-right", "bottom-left", "top-right", "top-left"], "bottom-right"),
    size: prop.enum(["sm", "default"]),
    horizontal: prop.boolean(),
  },
  render: (p) => (
    <div
      class={cx(
        "cu-speed-dial",
        t`cu-speed-dial-${p.position}`,
        toggle("cu-speed-dial-sm", eq(p.size, "sm")),
        toggle("cu-speed-dial-horizontal", p.horizontal),
        UserClass,
      )}
      data-cu-speed-dial
      {...Rest}
    >
      <Slot />
    </div>
  ),
});

// ── Steps ────────────────────────────────────────────────

export const Steps = defineComponent({
  name: "Steps",
  blade: "steps",
  props: { vertical: prop.boolean(false) },
  render: (p) => (
    <div class={cx("cu-steps", toggle("cu-steps-vertical", p.vertical), UserClass)} {...Rest}>
      <Slot />
    </div>
  ),
});

export const StepsItem = defineComponent({
  name: "StepsItem",
  blade: "steps.item",
  props: { status: prop.enum(["completed", "active", "upcoming"], "upcoming") },
  render: (p) => (
    <div class={cx("cu-steps-item", t`cu-steps-item-${p.status}`, UserClass)} {...Rest}>
      <Slot />
    </div>
  ),
});

export const StepsSeparator = bare("StepsSeparator", "steps.separator", "cu-steps-separator");

// ── Tabs ─────────────────────────────────────────────────

export const TabsTrigger = defineComponent({
  name: "TabsTrigger",
  blade: "tabs.trigger",
  props: { active: prop.boolean(false) },
  render: (p) => (
    <button
      role="tab"
      class={cx("cu-tabs-trigger", toggle("cu-tabs-trigger-active", p.active), UserClass)}
      // aria-selected 不是 HTML 布林屬性：false 時也要輸出 "false"
      aria-selected={cond(p.active, "true", "false")}
      {...Rest}
    >
      <Slot />
    </button>
  ),
});

// ── Toolbar ──────────────────────────────────────────────

export const ToolbarButton = defineComponent({
  name: "ToolbarButton",
  blade: "toolbar.button",
  props: { active: prop.boolean(false) },
  render: (p) => (
    <button class={cx("cu-toolbar-button", toggle("cu-toolbar-button-active", p.active), UserClass)} {...Rest}>
      <Slot />
    </button>
  ),
});

export const ToolbarSeparator = bare("ToolbarSeparator", "toolbar.separator", "cu-toolbar-separator", {
  role: "separator",
});

// ── Tree View ────────────────────────────────────────────

export const TreeItem = defineComponent({
  name: "TreeItem",
  blade: "tree.item",
  props: { open: prop.boolean(false) },
  render: (p) => (
    <details class={cx("cu-tree-item", UserClass)} open={p.open} {...Rest}>
      <Slot />
    </details>
  ),
});
