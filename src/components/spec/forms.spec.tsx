/**
 * forms 分類的元件規格（見 src/spec/runtime.ts 與 advanced.spec.tsx 的寫法）。
 */
import {
  Fragment,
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
  nullish,
  prop,
  required,
  t,
  toggle,
  typed,
  when,
  type Sym,
} from "@/spec/runtime";

// ── 共用 ─────────────────────────────────────────────────

/** 線條圖示（lucide）共用的 svg 屬性 */
const icon = (size: number, strokeWidth = 2) => ({
  xmlns: "http://www.w3.org/2000/svg",
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": strokeWidth,
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
});

/** `v && v !== "default" ? `${base}-${v}` : undefined`（尺寸 / 變體 class） */
const unlessDefault = (base: string, v: Sym) => cond(and(v, neq(v, "default")), t`${base}-${v}`);

/** 上下雙箭頭（Combobox / Multi Select trigger） */
const chevronsIcon = (cls: string) => (
  <svg class={cls} {...icon(16)}>
    <path d="m7 15 5 5 5-5" />
    <path d="m7 9 5-5 5 5" />
  </svg>
);

/** 放大鏡（Combobox / Multi Select / Transfer List 搜尋框） */
const searchIcon = (cls: string, size: number) => (
  <svg class={cls} {...icon(size)}>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

// ── Combobox ─────────────────────────────────────────────

export const Combobox = defineComponent({
  name: "Combobox",
  blade: "combobox",
  props: {
    placeholder: prop.string("Select..."),
    searchPlaceholder: prop.string("Search..."),
    emptyText: prop.string("No results found."),
  },
  render: (p) => (
    <div class={cx("cu-combobox", UserClass)} data-cu-combobox {...Rest}>
      <button type="button" class="cu-combobox-trigger" data-cu-combobox-trigger>
        <span data-cu-combobox-value class="cu-combobox-trigger-placeholder">
          {p.placeholder}
        </span>
        {chevronsIcon("cu-combobox-trigger-icon")}
      </button>
      <div class="cu-combobox-content" data-cu-combobox-content hidden>
        <div class="cu-combobox-search">
          {searchIcon("cu-combobox-search-icon", 16)}
          <input class="cu-combobox-input" data-cu-combobox-input placeholder={p.searchPlaceholder} />
        </div>
        <div class="cu-combobox-list" data-cu-combobox-list>
          <div class="cu-combobox-empty" data-cu-combobox-empty hidden>
            {p.emptyText}
          </div>
          <Slot />
        </div>
      </div>
    </div>
  ),
});

export const ComboboxItem = defineComponent({
  name: "ComboboxItem",
  blade: "combobox.item",
  props: { value: prop.string(), active: prop.boolean(false) },
  render: (p) => (
    <div
      class={cx("cu-combobox-item", toggle("cu-combobox-item-active", p.active), UserClass)}
      data-cu-combobox-item
      data-cu-value={p.value}
      {...Rest}
    >
      <Slot />
    </div>
  ),
});

// ── Copy Field ───────────────────────────────────────────

export const CopyField = defineComponent({
  name: "CopyField",
  blade: "copy-field",
  props: {
    muted: prop.boolean(undefined, "淡底、無陰影（指令片段常用）"),
    multiline: prop.boolean(undefined, "多行片段：保留換行、可水平捲動、按鈕靠上"),
  },
  render: (p) => (
    <div
      class={cx(
        "cu-copy-field",
        toggle("cu-copy-field-muted", p.muted),
        toggle("cu-copy-field-multiline", p.multiline),
        UserClass,
      )}
      {...Rest}
    >
      <Slot />
    </div>
  ),
});

// ── Dropzone ─────────────────────────────────────────────

// multiple 不在 Astro 的 HTML 布林屬性清單內：直接傳布林值時 false 會輸出 multiple="false"（瀏覽器仍視為允許多選），
// 因此以空字串表示「有」、null 表示「沒有」
export const Dropzone = defineComponent({
  name: "Dropzone",
  blade: "dropzone",
  props: { disabled: prop.boolean(false), multiple: prop.boolean(false), accept: prop.string() },
  render: (p) => (
    <div class={cx("cu-dropzone", toggle("cu-dropzone-disabled", p.disabled), UserClass)} data-cu-dropzone {...Rest}>
      <input
        type="file"
        class="cu-dropzone-input"
        data-cu-dropzone-input
        multiple={cond(p.multiple, "")}
        accept={p.accept}
        disabled={p.disabled}
      />
      <Slot />
    </div>
  ),
});

export const DropzoneIcon = defineComponent({
  name: "DropzoneIcon",
  blade: "dropzone.icon",
  render: () => (
    <svg class={cx("cu-dropzone-icon", UserClass)} {...icon(40, 1.5)} {...Rest}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
      <polyline points="17 8 12 3 7 8"></polyline>
      <line x1="12" y1="3" x2="12" y2="15"></line>
    </svg>
  ),
});

// ── Floating Label ───────────────────────────────────────

export const FloatingLabel = defineComponent({
  name: "FloatingLabel",
  blade: "floating-label",
  props: {
    label: required(prop.string()),
    type: typed(prop.string("text"), "astroHTML.JSX.HTMLInputTypeAttribute"),
    validation: prop.enum(["error", "success"]),
  },
  render: (p) => (
    <div class={cx("cu-floating-label", cond(p.validation, t`cu-floating-label-${p.validation}`), UserClass)}>
      <input type={p.type} class="cu-floating-label-input" placeholder=" " {...Rest} />
      <label class="cu-floating-label-text">{p.label}</label>
    </div>
  ),
});

// ── Input ────────────────────────────────────────────────

export const Input = defineComponent({
  name: "Input",
  blade: "input",
  doc: "原生 size（字元寬度）由元件尺寸 prop 取代",
  htmlAttributes: { element: "input", omit: ["size"] },
  props: {
    size: prop.enum(["sm", "default", "lg"]),
    variant: prop.enum(["default", "error", "success"]),
  },
  render: (p) => (
    <input
      class={cx("cu-input", unlessDefault("cu-input", p.size), unlessDefault("cu-input", p.variant), UserClass)}
      {...Rest}
    />
  ),
});

export const InputGroup = defineComponent({
  name: "InputGroup",
  blade: "input-group",
  props: { disabled: prop.boolean(false) },
  render: (p) => (
    <div class={cx("cu-input-group", toggle("cu-input-group-disabled", p.disabled), UserClass)} {...Rest}>
      <Slot />
    </div>
  ),
});

// ── Kbd / Label ──────────────────────────────────────────

export const Kbd = defineComponent({
  name: "Kbd",
  blade: "kbd",
  props: { size: prop.enum(["sm", "default", "lg"]) },
  render: (p) => (
    <kbd class={cx("cu-kbd", unlessDefault("cu-kbd", p.size), UserClass)} {...Rest}>
      <Slot />
    </kbd>
  ),
});

export const Label = defineComponent({
  name: "Label",
  blade: "label",
  doc: "延伸原生 <label> 屬性：for / form 等有型別檢查，React 寫法（htmlFor）會在 astro check 報錯",
  htmlAttributes: { element: "label" },
  props: { required: prop.boolean(false) },
  render: (p) => (
    <label class={cx("cu-label", toggle("cu-label-required", p.required), UserClass)} {...Rest}>
      <Slot />
    </label>
  ),
});

// ── Multi Select ─────────────────────────────────────────

export const MultiSelect = defineComponent({
  name: "MultiSelect",
  blade: "multi-select",
  doc: "標籤（含移除按鈕）由 JS 渲染在 trigger 的兄弟容器 data-cu-multi-select-tags，不能巢狀在 trigger <button> 內",
  props: {
    placeholder: prop.string("Select..."),
    searchPlaceholder: prop.string("Search..."),
    emptyText: prop.string("No results found."),
    searchable: prop.boolean(false),
  },
  render: (p) => (
    <div class={cx("cu-multi-select", UserClass)} data-cu-multi-select {...Rest}>
      <div class="cu-multi-select-control">
        <div class="cu-multi-select-tags" data-cu-multi-select-tags></div>
        <button type="button" class="cu-multi-select-trigger" data-cu-multi-select-trigger>
          <span class="cu-multi-select-placeholder" data-cu-multi-select-placeholder>
            {p.placeholder}
          </span>
          {chevronsIcon("cu-multi-select-icon")}
        </button>
      </div>
      <div class="cu-multi-select-content" data-cu-multi-select-content hidden>
        {when(
          p.searchable,
          <div class="cu-multi-select-search">
            {searchIcon("cu-multi-select-search-icon", 16)}
            <input class="cu-multi-select-input" data-cu-multi-select-input placeholder={p.searchPlaceholder} />
          </div>,
        )}
        <div class="cu-multi-select-list" data-cu-multi-select-list>
          <div class="cu-multi-select-empty" data-cu-multi-select-empty hidden>
            {p.emptyText}
          </div>
          <Slot />
        </div>
      </div>
    </div>
  ),
});

export const MultiSelectItem = defineComponent({
  name: "MultiSelectItem",
  blade: "multi-select.item",
  props: { value: required(prop.string()), active: prop.boolean(false) },
  render: (p) => (
    <div
      class={cx("cu-multi-select-item", toggle("cu-multi-select-item-active", p.active), UserClass)}
      data-cu-multi-select-item
      data-cu-value={p.value}
      {...Rest}
    >
      <Slot />
    </div>
  ),
});

// ── Number / Password / Search Input ─────────────────────

export const NumberInput = defineComponent({
  name: "NumberInput",
  blade: "number-input",
  props: {
    min: prop.number(),
    max: prop.number(),
    step: prop.number(1),
    value: prop.number(0),
    disabled: prop.boolean(false),
    decrementLabel: prop.string("Decrease", "遞減按鈕的無障礙名稱（aria-label），非英文介面請傳入翻譯"),
    incrementLabel: prop.string("Increase", "遞增按鈕的無障礙名稱（aria-label），非英文介面請傳入翻譯"),
  },
  render: (p) => (
    <div class={cx("cu-number-input", toggle("cu-number-input-disabled", p.disabled), UserClass)} data-cu-number-input>
      <button
        type="button"
        class="cu-number-input-button"
        data-cu-number-decrement
        disabled={p.disabled}
        aria-label={p.decrementLabel}
      >
        <svg {...icon(16)} aria-hidden="true">
          <path d="M5 12h14" />
        </svg>
      </button>
      <input
        class="cu-number-input-field"
        data-cu-number-field
        type="number"
        value={p.value}
        min={p.min}
        max={p.max}
        step={p.step}
        disabled={p.disabled}
        {...Rest}
      />
      <button
        type="button"
        class="cu-number-input-button"
        data-cu-number-increment
        disabled={p.disabled}
        aria-label={p.incrementLabel}
      >
        <svg {...icon(16)} aria-hidden="true">
          <path d="M5 12h14" />
          <path d="M12 5v14" />
        </svg>
      </button>
    </div>
  ),
});

export const PasswordInput = defineComponent({
  name: "PasswordInput",
  blade: "password-input",
  props: { disabled: prop.boolean() },
  render: (p) => (
    <div class={cx("cu-password-input", UserClass)} data-cu-password-input>
      <input class="cu-password-input-field" type="password" disabled={p.disabled} {...Rest} />
      <button
        type="button"
        class="cu-password-input-toggle"
        disabled={p.disabled}
        data-cu-password-toggle
        aria-label="Toggle password visibility"
      >
        <svg {...icon(16)} data-cu-password-icon-show>
          <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"></path>
          <circle cx="12" cy="12" r="3"></circle>
        </svg>
        <svg {...icon(16)} data-cu-password-icon-hide style="display:none">
          <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"></path>
          <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"></path>
          <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"></path>
          <path d="m2 2 20 20"></path>
        </svg>
      </button>
    </div>
  ),
});

export const SearchInput = defineComponent({
  name: "SearchInput",
  blade: "search-input",
  props: {
    clearable: prop.boolean(false),
    clearLabel: prop.string("Clear search", "清除按鈕的無障礙名稱（aria-label），非英文介面請傳入翻譯"),
  },
  render: (p) => (
    <div class={cx("cu-input-search", UserClass)}>
      <svg {...icon(16)} class="cu-input-search-icon" aria-hidden="true">
        <circle cx="11" cy="11" r="8"></circle>
        <path d="m21 21-4.3-4.3"></path>
      </svg>
      <input class="cu-input-search-field" type="search" {...Rest} />
      {when(
        p.clearable,
        <button type="button" class="cu-input-search-clear" data-cu-search-clear aria-label={p.clearLabel}>
          <svg {...icon(14)} aria-hidden="true">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>,
      )}
    </div>
  ),
});

// ── Segmented Control ────────────────────────────────────

export const SegmentedControl = defineComponent({
  name: "SegmentedControl",
  blade: "segmented-control",
  props: { size: prop.enum(["sm", "default", "lg"]), block: prop.boolean() },
  render: (p) => (
    <div
      class={cx(
        "cu-segmented",
        unlessDefault("cu-segmented", p.size),
        toggle("cu-segmented-block", p.block),
        UserClass,
      )}
      {...Rest}
    >
      <Slot />
    </div>
  ),
});

export const SegmentedControlItem = defineComponent({
  name: "SegmentedControlItem",
  blade: "segmented-control.item",
  props: {
    name: required(prop.string()),
    value: required(prop.string()),
    checked: prop.boolean(),
    disabled: prop.boolean(),
  },
  render: (p) => {
    // name / value 為必填；比照原本 JS 樣板字串的行為，未傳入時以 "undefined" 組 id（PHP 會把 null 接成空字串）
    const id = t`cu-seg-${nullish(p.name, "undefined")}-${nullish(p.value, "undefined")}`;
    return (
      <>
        <input
          type="radio"
          id={id}
          name={p.name}
          value={p.value}
          class="cu-segmented-input"
          checked={p.checked}
          disabled={p.disabled}
        />
        <label
          for={id}
          class={cx("cu-segmented-item", toggle("cu-segmented-item-active", p.checked), UserClass)}
          {...Rest}
        >
          <Slot />
        </label>
      </>
    );
  },
});

// ── Select / Tag Input ───────────────────────────────────

export const Select = defineComponent({
  name: "Select",
  blade: "select",
  doc: "class 套用在外層 wrapper，其餘屬性透傳給 <select>",
  htmlAttributes: { element: "select" },
  render: () => (
    <div class={cx("cu-select-wrapper", UserClass)}>
      <select class="cu-select" {...Rest}>
        <Slot />
      </select>
      <svg {...icon(16)} class="cu-select-icon">
        <path d="m6 9 6 6 6-6"></path>
      </svg>
    </div>
  ),
});

export const TagInput = defineComponent({
  name: "TagInput",
  blade: "tag-input",
  props: {
    placeholder: prop.string("Add tag..."),
    variant: prop.enum(["default", "primary", "outline"]),
    disabled: prop.boolean(),
  },
  render: (p) => (
    <div
      class={cx(
        "cu-tag-input",
        unlessDefault("cu-tag-input", p.variant),
        toggle("cu-tag-input-disabled", p.disabled),
        UserClass,
      )}
      data-cu-tag-input
      {...Rest}
    >
      <input
        type="text"
        class="cu-tag-input-field"
        placeholder={p.placeholder}
        disabled={p.disabled}
        data-cu-tag-input-field
      />
    </div>
  ),
});

// ── Textarea ─────────────────────────────────────────────

// <textarea> 內容是 RCDATA：Astro emitter 對 textarea 內的 <Slot /> 改以 set:html 輸出 slot 內容
// （原本手寫的 Textarea.astro 會輸出字面上的「<slot />」，預設內容從未生效）
export const Textarea = defineComponent({
  name: "Textarea",
  blade: "textarea",
  htmlAttributes: { element: "textarea" },
  props: { variant: prop.enum(["default", "error", "success"]), auto: prop.boolean(false) },
  render: (p) => (
    <textarea
      class={cx("cu-textarea", unlessDefault("cu-textarea", p.variant), toggle("cu-textarea-auto", p.auto), UserClass)}
      {...Rest}
    >
      <Slot />
    </textarea>
  ),
});

// ── Toggle / Toggle Group ────────────────────────────────

export const Toggle = defineComponent({
  name: "Toggle",
  blade: "toggle",
  props: { size: prop.enum(["default", "sm", "lg"], "default") },
  render: (p) => (
    <label class={cx("cu-toggle-wrapper", UserClass)}>
      <input type="checkbox" class="cu-toggle-input" {...Rest} />
      <span class={cx("cu-toggle", toggle(t`cu-toggle-${p.size}`, neq(p.size, "default")))}>
        <span class="cu-toggle-thumb"></span>
      </span>
      <Slot />
    </label>
  ),
});

export const ToggleGroup = defineComponent({
  name: "ToggleGroup",
  blade: "toggle-group",
  props: {
    size: prop.enum(["sm", "default", "lg"]),
    variant: prop.enum(["default", "outline"]),
    multiple: prop.boolean(),
    block: prop.boolean(),
  },
  render: (p) => (
    <div
      class={cx(
        "cu-toggle-group",
        unlessDefault("cu-toggle-group", p.size),
        toggle("cu-toggle-group-outline", eq(p.variant, "outline")),
        toggle("cu-toggle-group-multiple", p.multiple),
        toggle("cu-toggle-group-block", p.block),
        UserClass,
      )}
      role="group"
      {...Rest}
    >
      <Slot />
    </div>
  ),
});

export const ToggleGroupItem = defineComponent({
  name: "ToggleGroupItem",
  blade: "toggle-group.item",
  props: { active: prop.boolean(), disabled: prop.boolean() },
  render: (p) => (
    <button
      type="button"
      class={cx("cu-toggle-group-item", toggle("cu-toggle-group-item-active", p.active), UserClass)}
      disabled={p.disabled}
      aria-pressed={cond(p.active, "true", "false")}
      {...Rest}
    >
      <Slot />
    </button>
  ),
});

// ── Transfer List ────────────────────────────────────────

const SIDES = ["left", "right"] as const;

export const TransferListActions = defineComponent({
  name: "TransferListActions",
  blade: "transfer-list.actions",
  props: {
    toRightLabel: prop.string("Move to selected", "移到右側清單按鈕的無障礙名稱（aria-label），非英文介面請傳入翻譯"),
    toLeftLabel: prop.string("Move to available", "移到左側清單按鈕的無障礙名稱（aria-label），非英文介面請傳入翻譯"),
  },
  render: (p) => (
    <div class={cx("cu-transfer-list-actions", UserClass)} {...Rest}>
      <button
        type="button"
        class="cu-transfer-list-actions-button"
        data-cu-transfer-to-right
        disabled
        aria-label={p.toRightLabel}
      >
        <svg {...icon(16)} aria-hidden="true">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>
      <button
        type="button"
        class="cu-transfer-list-actions-button"
        data-cu-transfer-to-left
        disabled
        aria-label={p.toLeftLabel}
      >
        <svg {...icon(16)} aria-hidden="true">
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>
    </div>
  ),
});

export const TransferListHeader = defineComponent({
  name: "TransferListHeader",
  blade: "transfer-list.header",
  props: { side: required(prop.enum(SIDES)), title: required(prop.string()) },
  render: (p) => (
    <div class={cx("cu-transfer-list-header", UserClass)} {...Rest}>
      <input type="checkbox" class="cu-checkbox" data-cu-transfer-check-all={p.side} />
      <span class="cu-transfer-list-header-title">{p.title}</span>
      <span class="cu-transfer-list-header-count" data-cu-transfer-count={p.side}>
        <Slot />
      </span>
    </div>
  ),
});

export const TransferListItem = defineComponent({
  name: "TransferListItem",
  blade: "transfer-list.item",
  props: { value: prop.string() },
  render: (p) => (
    <label class={cx("cu-transfer-list-item", UserClass)} {...Rest}>
      <input type="checkbox" class="cu-checkbox" data-cu-transfer-check data-cu-value={p.value} />
      <Slot />
    </label>
  ),
});

export const TransferListPanel = defineComponent({
  name: "TransferListPanel",
  blade: "transfer-list.panel",
  props: { side: required(prop.enum(SIDES)) },
  render: (p) => (
    <div class={cx("cu-transfer-list-panel", UserClass)} data-cu-transfer-panel={p.side} {...Rest}>
      <Slot />
    </div>
  ),
});

export const TransferListSearch = defineComponent({
  name: "TransferListSearch",
  blade: "transfer-list.search",
  props: { side: required(prop.enum(SIDES)), placeholder: prop.string("Search...") },
  render: (p) => (
    <div class={cx("cu-transfer-list-search", UserClass)} {...Rest}>
      {searchIcon("cu-transfer-list-search-icon", 14)}
      <input
        class="cu-transfer-list-search-input"
        data-cu-transfer-search={p.side}
        type="search"
        placeholder={p.placeholder}
      />
    </div>
  ),
});
