# Cubby UI

> Framework-agnostic UI component library. Pure HTML + Tailwind CSS. No React, Vue, or any JS framework required. Components are designed to copy-paste directly into any project.

## Installation

```html
<!-- Option A: CDN -->
<link rel="stylesheet" href="https://unpkg.com/cubby-ui/dist/core/cubby-ui.min.css">
<script src="https://unpkg.com/cubby-ui/dist/core/cubby-ui.min.js"></script>

<!-- Option B: npm -->
<!-- npm install cubby-ui -->
<link rel="stylesheet" href="node_modules/cubby-ui/dist/core/cubby-ui.css">
<script src="node_modules/cubby-ui/dist/core/cubby-ui.js"></script>
```

```js
// ES module
import 'cubby-ui/css';
import CubbyUI from 'cubby-ui';
```

## CSS Class Naming Convention

All classes use the `cu-` prefix.

- Base: `cu-{component}` — e.g. `cu-button`, `cu-input`, `cu-card`
- Variant: `cu-{component}-{variant}` — e.g. `cu-button-destructive`, `cu-badge-success`
- Size: `cu-{component}-{size}` — e.g. `cu-button-sm`, `cu-button-lg`
- Sub-element: `cu-{component}-{part}` — e.g. `cu-card-header`, `cu-sidebar-item`
- Wrapper: `cu-{component}-wrapper` — e.g. `cu-checkbox-wrapper`, `cu-select-wrapper`
- State: `cu-{component}-{part}-{state}` — e.g. `cu-sidebar-item-active`, `cu-tabs-trigger-active`
- Modifier: `cu-{component}-{modifier}` — e.g. `cu-card-hover` (opt-in shadow)

## JavaScript API

Interactive components are initialized automatically on `DOMContentLoaded`.

```js
CubbyUI.init(root?)     // Initialize registered components (whole document, or only inside root). Safe to call repeatedly.
CubbyUI.destroy()       // Stop tracking everything + remove document-level listeners (before an SPA route change). init() re-registers.
CubbyUI.refresh()       // Untrack removed elements + re-init (after dynamic content updates).
CubbyUI.observe(root?)  // Watch DOM mutations: added components init automatically, removed ones are untracked (Livewire / HTMX / Turbo).
CubbyUI.unobserve()
CubbyUI.get(el, name?)  // Component instance: overlays expose open() / close() / toggle() / isOpen(); Tabs select(value).
CubbyUI.register(CubbyUI.defineComponent({ name, selector, setup(el, ctx) { … } }))  // Custom components share the same lifecycle.
CubbyUI.DATA_ATTRS      // Every data-* attribute name (also a named export).
```

Auto-observe: add `data-cu-observe` to the `<script src="cubby-ui.js">` tag or to `<html>`.

On-demand ESM (bundlers): `import { register, init } from "cubby-ui/esm/core"; import dropdown from "cubby-ui/esm/components/dropdown"; register(dropdown); init();` — `cubby-ui/esm` is the full build with auto-init.

Events: every component dispatches bubbling, cancelable `cu:<component>:<event>` CustomEvents on its root, named like its `data-cu-<component>` attribute (e.g. `cu:multi-select:change`, `cu:sortable-list:change`). Overlays (Dropdown, Popover, Menubar, Combobox, Multi Select, Date Picker, Context Menu, Command Palette, Dialog, Drawer, Alert Dialog, Mobile Nav, Speed Dial, Hover Card) fire `cu:<component>:open` / `cu:<component>:close`.

Browser support: Baseline 2024 (Chrome / Edge 120+, Firefox 121+, Safari 17.2+).

Interactive components use `data-*` attributes — no JS calls required for markup-driven usage.

## Design System

Semantic color tokens (CSS variables, use in Tailwind or plain CSS):
- `--color-primary` / `--color-primary-foreground`
- `--color-secondary` / `--color-secondary-foreground`
- `--color-destructive` / `--color-destructive-foreground`
- `--color-success` / `--color-success-foreground`
- `--color-warning` / `--color-warning-foreground`
- `--color-info` / `--color-info-foreground`
- `--color-muted` / `--color-muted-foreground`
- `--color-accent` / `--color-accent-foreground`
- `--color-background` / `--color-foreground`
- `--color-card` / `--color-card-foreground`
- `--color-border`, `--color-input`, `--color-ring`
- `--color-chart-1` … `--color-chart-5` — categorical chart palette (fixed order; validated for color-vision deficiency and 3:1 contrast in both modes)

Dark mode: add `.dark` class on `<html>` or `<body>`.

Right-to-left: component CSS uses logical properties — set `dir="rtl"` on `<html>` (or a container) and paddings, icons, close buttons and corner rounding mirror automatically. Classes named after a physical side (`cu-drawer-left` / `right`, Toast position classes) keep their side.

Forced colors (Windows High Contrast): built in, no extra markup. `:focus-visible` gets a `Highlight` outline (box-shadow rings are dropped), selected / highlighted items (tabs, segmented control, toggle group, pagination, nav, sidebar, menus, listbox options, calendar selected day, completed steps) fill with `Highlight` / `HighlightText`, surfaces drawn only by background (solid buttons, badges, tags, chat bubbles, tooltips, progress tracks) get a border or outline, and color-as-content (chart series, color picker, image compare) keeps its author colors. Semantic variant hues (success / warning / destructive) cannot survive forced colors, so keep their meaning in text or an icon. When you style your own state classes, do the same inside `@media (forced-colors: active)`.

---

## Components Reference

### Typography

{{component:Headings}}

{{component:Paragraph}}

{{component:Kbd}}

{{component:Blockquote}}

{{component:List}}

{{component:Link}}

{{component:Text}}

{{component:HR}}

---

### Basic

{{component:Aspect Ratio}}

{{component:Button}}

{{component:Button Group}}

{{component:Card}}

{{component:Copy Button}}

{{component:Separator}}

{{component:Avatar}}

{{component:Badge}}

---

### Forms

{{component:Input}}

{{component:Input Group}}

{{component:Password Input}}

{{component:Pin Input}}

{{component:Textarea}}

{{component:Label}}

{{component:Select}}

{{component:Checkbox}}

{{component:Checkbox Group}}

{{component:Color Picker}}

{{component:Radio}}

{{component:Toggle}}

{{component:Range}}

{{component:Search Input}}

{{component:File Input}}

{{component:Form Group}}

{{component:Number Input}}

{{component:Combobox}}

{{component:Date Picker}}

{{component:Multi Select}}

{{component:Dropzone}}

{{component:Transfer List}}

{{component:Toggle Group}}

{{component:Rating}}

{{component:Tag Input}}

{{component:Floating Label}}

---

### Data Display

{{component:Code Block}}

{{component:Chart}}

{{component:Accordion}}

{{component:Sortable List}}

{{component:Collapsible}}

{{component:Stat Card}}

{{component:Timeline}}

{{component:Tree View}}

{{component:Data Table}}

{{component:Table}}

{{component:Setting Item}}

---

### Content

{{component:Carousel}}

{{component:Countdown}}

{{component:Diff Viewer}}

{{component:Image Compare}}

{{component:Marquee}}

---

### Feedback

{{component:Alert}}

{{component:Progress}}

{{component:Skeleton}}

{{component:Spinner}}

{{component:Empty State}}

{{component:Notification}}

{{component:Toast}}

---

### Overlay

{{component:Command Palette}}

{{component:Context Menu}}

{{component:Dialog}}

{{component:Drawer}}

{{component:Alert Dialog}}

{{component:Dropdown Menu}}

{{component:Popover}}

{{component:Hover Card}}

{{component:Tooltip}}

{{component:Menubar}}

{{component:Tour}}

---

### Navigation

{{component:Tabs}}

{{component:Breadcrumb}}

{{component:Pagination}}

{{component:Segmented Control}}

{{component:Steps}}

**Menubar** — see Overlay section above.

{{component:Speed Dial}}

{{component:Back to Top}}

---

### Layout

{{component:Kanban}}

{{component:Container}}

{{component:Header}}

{{component:Nav}}

{{component:Sidebar}}

{{component:Page Header}}

{{component:Filter Bar}}

{{component:Resizable Panels}}

{{component:Scroll Area}}

{{component:Toolbar}}

---

### AI

{{component:Chat Bubble}}

{{component:Chat Input}}

{{component:Chat Typing}}

---

## Interactive Components — Complete data-* Attribute Reference

| Component | Container | Trigger | Content | Close/Action | Other |
|-----------|-----------|---------|---------|-------------|-------|
| Tabs | `data-cu-tabs` | `data-cu-tabs-trigger="value"` | `data-cu-tabs-content="value"` | `data-cu-tabs-close` | `data-cu-tabs-scrollable` |
| Dropdown | `data-cu-dropdown` | `data-cu-dropdown-trigger` | `data-cu-dropdown-content` | — | — |
| Carousel | `data-cu-carousel` | `data-cu-carousel-prev` / `data-cu-carousel-next` / `data-cu-carousel-dot` | `data-cu-carousel-viewport` | — | `data-cu-carousel-slide` (each slide) |
| Color Picker | `data-cu-color-picker` | — | — | — | `data-cu-color-picker-value`, `data-cu-color-picker-saturation`, `data-cu-color-picker-saturation-pointer`, `data-cu-color-picker-hue`, `data-cu-color-picker-hue-pointer`, `data-cu-color-picker-preview`, `data-cu-color-picker-input`, `data-cu-color-picker-hidden`, `data-cu-color-picker-swatch` |
| Combobox | `data-cu-combobox` | `data-cu-combobox-trigger` | `data-cu-combobox-content` | — | `data-cu-combobox-input`, `data-cu-combobox-item`, `data-cu-combobox-value`, `data-cu-combobox-list`, `data-cu-combobox-empty`, `data-cu-combobox-debounce` |
| Command Palette | `data-cu-command` (on `<dialog id="...">`) | `data-cu-command-trigger="id"` (or Ctrl / Cmd + K) | `data-cu-command-list` | — | `data-cu-command-input`, `data-cu-command-group`, `data-cu-command-item`, `data-cu-command-value`, `data-cu-command-separator`, `data-cu-command-empty`, `data-cu-command-active` (state, on active item) |
| Context Menu | `data-cu-context-menu` | — | `data-cu-context-menu-content` | — | — |
| Date Picker | `data-cu-date-picker` | `data-cu-date-picker-trigger` | `data-cu-date-picker-content` | — | `data-cu-date-picker-value`, `data-cu-date-picker-input` (hidden, fires `change`), plus the Calendar attributes below on the inner `.cu-calendar` |
| Calendar | `data-cu-calendar` | `data-cu-calendar-prev` / `data-cu-calendar-next` | `data-cu-calendar-grid` (rendered by JS) | — | `data-cu-calendar-title`, `data-cu-calendar-min`, `data-cu-calendar-max`, `data-cu-calendar-locale` |
| Checkbox Group | `data-cu-checkbox-group` | `data-cu-checkbox-group-selectall` | — | — | `data-cu-checkbox-group-item` |
| Segmented Control | `data-cu-segmented` | `.cu-segmented-item` buttons, or `.cu-segmented-input` radios + `<label for>` | — | — | — |
| Toggle Group | `data-cu-toggle-group` | `.cu-toggle-group-item` buttons | — | — | `data-cu-toggle-group-multiple` |
| Rating | `data-cu-rating` | `data-cu-rating-star="N"` (on `<button type="button">`) | — | — | `data-cu-rating-value`, `data-cu-rating-star-text` |
| Tag Input | `data-cu-tag-input` | — | — | `.cu-tag-input-tag-remove` | `data-cu-tag-input-field`, `data-cu-tag-max`, `data-cu-tag-value` |
| Sortable List | `data-cu-sortable-list` | — | — | — | `data-cu-sortable-item` (+ `draggable="true"`), `data-cu-sortable-handle` |
| Kanban | `data-cu-kanban` | — | `data-cu-kanban-column-body` | — | `data-cu-kanban-column`, `data-cu-kanban-card` (+ `draggable="true"`) |
| Countdown | `data-cu-countdown` | — | — | — | `data-cu-countdown-target`, `data-cu-countdown-days` / `-hours` / `-minutes` / `-seconds` (on the value elements) |
| Image Compare | `data-cu-image-compare` | — | — | — | — |
| Speed Dial | `data-cu-speed-dial` | `data-cu-speed-dial-trigger` | `data-cu-speed-dial-actions` | — | `data-cu-open` (state) |
| Back to Top | `data-cu-back-to-top` (on the button) | — | — | — | `data-cu-back-to-top-threshold`, `data-cu-visible` (state) |
| Tour | `data-cu-tour` | `cu:tour:start` event | — | — | `data-cu-tour-steps`, `data-cu-tour-auto` |
| Mobile Nav (Header) | — | `data-cu-mobile-nav-trigger="id"` | `data-cu-mobile-nav-panel="id"` | `data-cu-mobile-nav-close` | `data-cu-mobile-nav` (backdrop `id`), `data-cu-mobile-nav-clone`, `data-cu-mobile-nav-open` (state) |
| Multi Select | `data-cu-multi-select` | `data-cu-multi-select-trigger` | `data-cu-multi-select-content` | — | `data-cu-multi-select-input`, `data-cu-multi-select-item`, `data-cu-multi-select-tags`, `data-cu-multi-select-placeholder`, `data-cu-multi-select-list`, `data-cu-multi-select-empty`, `data-cu-multi-select-debounce`, `data-cu-multi-select-remove-text`, `data-cu-value` |
| Number Input | `data-cu-number-input` | `data-cu-number-increment` / `data-cu-number-decrement` | — | — | `data-cu-number-field` (on input) |
| Password Input | `data-cu-password-input` | — | — | — | `data-cu-password-toggle`, `data-cu-password-icon-show`, `data-cu-password-icon-hide` |
| Pin Input | `data-cu-pin-input` | — | — | — | `data-cu-pin-input-type` |
| Dropzone | `data-cu-dropzone` | — | — | — | `data-cu-dropzone-input` (on file input) |
| Resizable | `data-cu-resizable` | — | — | — | `data-cu-resizable-panel`, `data-cu-resizable-handle`, `data-cu-resizing` (on active handle), `data-cu-min-size`, `data-cu-max-size` |
| Transfer List | `data-cu-transfer-list` | `data-cu-transfer-to-right` / `data-cu-transfer-to-left` | `data-cu-transfer-panel="left\|right"` | — | `data-cu-transfer-check`, `data-cu-transfer-check-all="left\|right"`, `data-cu-transfer-count="left\|right"`, `data-cu-transfer-search="left\|right"`, `data-cu-value` |
| Dialog | — | `data-cu-dialog-trigger="id"` | `data-cu-dialog` (on `<dialog id="...">`) | `data-cu-dialog-close` | — |
| Drawer | — | `data-cu-drawer-trigger="id"` | `data-cu-drawer` (on `<dialog id="...">`) | `data-cu-drawer-close` | — |
| Alert Dialog | — | `data-cu-alert-dialog-trigger="id"` | `data-cu-alert-dialog` (on `<dialog id="...">`) | `data-cu-alert-dialog-cancel`, `data-cu-alert-dialog-action` | — |
| Toast | — | `data-cu-toast-trigger` | `data-cu-toast-container` | `data-cu-toast-close` | `data-cu-toast-title`, `data-cu-toast-description`, `data-cu-toast-variant`, `data-cu-toast-duration`, `data-cu-toast-max`, `data-cu-toast-close-text`. JS API: `CubbyUI.toast.show()`, `CubbyUI.toast.promise()` |
| Input Clearable | `data-cu-input-clearable` | — | — | `data-cu-input-clear` | — |
| Search Input | — | — | — | `data-cu-search-clear` (on the clear button inside `cu-input-search`) | — |
| Alert Expandable | `data-cu-alert-expandable` | `data-cu-alert-expand-trigger` | `data-cu-alert-expandable-content` | — | — |
| Data Table Expandable | `data-cu-data-table-expandable` | `data-cu-expand-row` | — | — | — |
| Copy Button | — | `data-cu-copy="text"` / `data-cu-copy-target="#id"` | — | — | `data-cu-copy-label`, `data-cu-copy-success-text`, `data-cu-copy-error-text`, `data-cu-copy-duration`, `data-cu-copy-live`; states `data-cu-copied`, `data-cu-copy-failed` |
| Code Block | `data-cu-code-block` | `data-cu-code-block-copy` | — | — | `data-cu-code-block-label`, `data-cu-code-block-success-text`, `data-cu-code-block-error-text` (on container); states `data-cu-copied`, `data-cu-copy-failed` (on button) |
| Popover | `data-cu-popover` | `data-cu-popover-trigger` | `data-cu-popover-content` | — | — |
| Menubar | `data-cu-menubar` | `data-cu-menubar-trigger` | `data-cu-menubar-content` | — | `data-cu-menubar-menu` (per menu wrapper) |

---

## Common Mistakes

1. **Separator without a direction class** — `cu-separator` has no size on its own; add `cu-separator-horizontal` or `cu-separator-vertical`.
2. **Missing wrapper** — Checkbox, Radio, Toggle, Select, Search Input and File Input need their `cu-*-wrapper` outer element.
3. **Dialog trigger / marker mismatch** — the value of `data-cu-dialog-trigger` must match the `<dialog id="...">`, and the `<dialog>` itself needs `data-cu-dialog` / `data-cu-drawer` / `data-cu-alert-dialog`; without the marker it still opens, but close buttons, backdrop click and focus return do nothing.
4. **Tabs `hidden`** — the initially active panel has no `hidden`; every other panel does.
5. **Floating content `hidden`** — Dropdown, Combobox, Multi Select, Popover and Menubar content start with the `hidden` attribute; the JS opens it in the top layer.
6. **Multi Select items without `data-cu-value`** — tags cannot render. Keep the tag container `data-cu-multi-select-tags` outside the trigger `<button>` (siblings inside `cu-multi-select-control`); remove buttons must not be nested in a button.
7. **Container without a size class** — `cu-container` needs a size such as `cu-container-xl`.
8. **Adding JS to CSS-only components** — Accordion, Collapsible (`<details>`), Tooltip and Hover Card work without JS (Hover Card has an optional JS mode via `data-cu-hover-card` for delays and viewport-aware placement).
