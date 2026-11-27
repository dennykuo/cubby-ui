/**
 * 需要迴圈、具名 slot、動態標籤、元件引用等能力的元件（原本 Blade 轉換器無法處理、改用手寫 override 的元件）。
 */
import {
  Dynamic,
  Fragment,
  Rest,
  Slot,
  UserClass,
  and,
  cond,
  cx,
  defineComponent,
  each,
  eq,
  floor,
  gt,
  h,
  length,
  lower,
  lt,
  lte,
  minus,
  not,
  nullish,
  or,
  overridable,
  prop,
  range,
  replace,
  required,
  round,
  str,
  t,
  toggle,
  when,
} from "@/spec/runtime";

const STAR_POINTS = "12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2";
const COPY_ICON = (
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
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </svg>
);

export const Heading = defineComponent({
  name: "Heading",
  blade: "heading",
  props: { level: prop.enum([1, 2, 3, 4, 5], 1) },
  render: (p) => (
    <Dynamic tag={t`h${p.level}`} class={cx(t`cu-h${p.level}`, UserClass)} {...Rest}>
      <Slot />
    </Dynamic>
  ),
});

export const List = defineComponent({
  name: "List",
  blade: "list",
  props: { type: prop.enum(["disc", "decimal", "none"], "disc") },
  render: (p) => (
    <Dynamic
      tag={cond(eq(p.type, "decimal"), "ol", "ul")}
      class={cx("cu-list", t`cu-list-${p.type}`, UserClass)}
      {...Rest}
    >
      <Slot />
    </Dynamic>
  ),
});

export const Marquee = defineComponent({
  name: "Marquee",
  blade: "marquee",
  props: {
    duration: prop.string("30s"),
    reverse: prop.boolean(),
    vertical: prop.boolean(),
    fade: prop.boolean(),
    pauseOnHover: prop.boolean(),
  },
  render: (p) => (
    <div
      class={cx(
        "cu-marquee",
        toggle("cu-marquee-reverse", p.reverse),
        toggle("cu-marquee-vertical", p.vertical),
        toggle("cu-marquee-fade", p.fade),
        toggle("cu-marquee-pause-on-hover", p.pauseOnHover),
        UserClass,
      )}
      style={t`--cu-marquee-duration: ${p.duration};`}
      {...Rest}
    >
      <div class="cu-marquee-content">
        <Slot />
      </div>
      <div class="cu-marquee-content" aria-hidden="true">
        <Slot />
      </div>
    </div>
  ),
});

export const ResizablePanel = defineComponent({
  name: "ResizablePanel",
  blade: "resizable.panel",
  props: { defaultSize: prop.number(50), minSize: prop.number(), maxSize: prop.number() },
  render: (p) => (
    <div
      class={cx("cu-resizable-panel", UserClass)}
      data-cu-resizable-panel
      style={t`flex-grow: ${p.defaultSize}`}
      data-cu-min-size={p.minSize}
      data-cu-max-size={p.maxSize}
      {...Rest}
    >
      <Slot />
    </div>
  ),
});

export const Calendar = defineComponent({
  name: "Calendar",
  blade: "calendar",
  props: {
    min: prop.string(),
    max: prop.string(),
    weekdays: prop.strings(
      ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
      "星期列文字（週日起 7 個），預設英文；月份標題與日期名稱則由 JS 依 lang / data-cu-calendar-locale 產生",
    ),
  },
  render: (p) => (
    <div
      class={cx("cu-calendar", UserClass)}
      data-cu-calendar
      data-cu-calendar-min={p.min}
      data-cu-calendar-max={p.max}
      {...Rest}
    >
      <div class="cu-calendar-header">
        <button type="button" class="cu-calendar-nav" data-cu-calendar-prev aria-label="Previous month">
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
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <span class="cu-calendar-title" data-cu-calendar-title></span>
        <button type="button" class="cu-calendar-nav" data-cu-calendar-next aria-label="Next month">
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
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
      <div class="cu-calendar-weekdays">
        {each(p.weekdays, (day) => (
          <span class="cu-calendar-weekday">{day}</span>
        ))}
      </div>
      <div class="cu-calendar-grid" data-cu-calendar-grid></div>
    </div>
  ),
});

export const DatePicker = defineComponent({
  name: "DatePicker",
  blade: "date-picker",
  props: {
    placeholder: prop.string("Pick a date"),
    value: prop.string(),
    min: prop.string(),
    max: prop.string(),
    weekdays: prop.strings(undefined, "星期列文字（週日起 7 個），轉給內部 Calendar"),
    disabled: prop.boolean(false),
  },
  render: (p) => (
    <div class={cx("cu-date-picker", UserClass)} data-cu-date-picker {...Rest}>
      <button type="button" class="cu-date-picker-trigger" data-cu-date-picker-trigger disabled={p.disabled}>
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
          class="cu-date-picker-trigger-icon"
        >
          <path d="M8 2v4" />
          <path d="M16 2v4" />
          <rect width="18" height="18" x="3" y="4" rx="2" />
          <path d="M3 10h18" />
        </svg>
        <span data-cu-date-picker-value class={cx(toggle("cu-date-picker-trigger-placeholder", not(p.value)))}>
          {or(p.value, p.placeholder)}
        </span>
      </button>
      <input type="hidden" data-cu-date-picker-input value={or(p.value, "")} />
      <div class="cu-date-picker-content" data-cu-date-picker-content>
        <Calendar min={p.min} max={p.max} weekdays={p.weekdays} />
      </div>
    </div>
  ),
});

export const PinInput = defineComponent({
  name: "PinInput",
  blade: "pin-input",
  props: {
    length: prop.number(4),
    type: prop.enum(["numeric", "alphanumeric"], "numeric"),
    disabled: prop.boolean(),
    error: prop.boolean(),
    size: prop.enum(["sm", "default", "lg"], "default"),
  },
  render: (p) => (
    <div
      class={cx(
        "cu-pin-input",
        toggle("cu-pin-input-sm", eq(p.size, "sm")),
        toggle("cu-pin-input-lg", eq(p.size, "lg")),
        toggle("cu-pin-input-error", p.error),
        UserClass,
      )}
      data-cu-pin-input
      data-cu-pin-input-type={p.type}
      {...Rest}
    >
      {range(1, p.length, () => (
        <input
          class="cu-pin-input-field"
          type="text"
          maxlength="1"
          inputmode={cond(eq(p.type, "numeric"), "numeric", "text")}
          autocomplete="one-time-code"
          disabled={p.disabled}
        />
      ))}
    </div>
  ),
});

export const CodeBlock = defineComponent({
  name: "CodeBlock",
  blade: "code-block",
  props: {
    language: prop.string(),
    filename: prop.string(),
    theme: prop.enum(["dark", "light"]),
    variant: prop.enum(["dark", "light"], undefined, "舊名，建議改用 theme；保留以向後相容"),
  },
  render: (p) => {
    const copyButton = (
      <button type="button" class="cu-code-block-copy" data-cu-code-block-copy>
        {COPY_ICON}
        <span data-cu-code-block-label>Copy</span>
      </button>
    );
    return (
      <div
        class={cx(
          "cu-code-block",
          toggle("cu-code-block-light", eq(nullish(p.theme, nullish(p.variant, "dark")), "light")),
          UserClass,
        )}
        data-cu-code-block
        {...Rest}
      >
        {when(
          or(p.language, p.filename),
          <div class="cu-code-block-header">
            <span>{or(p.filename, p.language)}</span>
            {copyButton}
          </div>,
          copyButton,
        )}
        <pre class="cu-code-block-pre">
          <code class={cond(p.language, t`language-${lower(p.language)}`)}>
            <Slot />
          </code>
        </pre>
      </div>
    );
  },
});

export const ColorPicker = defineComponent({
  name: "ColorPicker",
  blade: "color-picker",
  props: { value: prop.string("#ff0000"), swatches: prop.strings() },
  render: (p) => (
    <div class={cx("cu-color-picker", UserClass)} data-cu-color-picker data-cu-color-picker-value={p.value} {...Rest}>
      <div class="cu-color-picker-saturation" data-cu-color-picker-saturation>
        <div class="cu-color-picker-saturation-pointer" data-cu-color-picker-saturation-pointer></div>
      </div>
      <div class="cu-color-picker-hue" data-cu-color-picker-hue>
        <div class="cu-color-picker-hue-pointer" data-cu-color-picker-hue-pointer></div>
      </div>
      <div class="cu-color-picker-controls">
        <div class="cu-color-picker-preview" data-cu-color-picker-preview></div>
        <input
          type="text"
          class="cu-color-picker-input"
          data-cu-color-picker-input
          value={p.value}
          maxlength="7"
          spellcheck="false"
          autocomplete="off"
        />
      </div>
      <input type="hidden" data-cu-color-picker-hidden value={p.value} />
      {when(
        and(p.swatches, gt(length(p.swatches), 0)),
        <div class="cu-color-picker-swatches">
          {each(p.swatches, (color) => (
            <button
              type="button"
              class="cu-color-picker-swatch"
              data-cu-color-picker-swatch={color}
              style={t`background-color: ${color};`}
              aria-label={t`Select ${color}`}
            ></button>
          ))}
        </div>,
      )}
    </div>
  ),
});

export const Rating = defineComponent({
  name: "Rating",
  blade: "rating",
  props: {
    value: prop.number(0),
    max: prop.number(5),
    size: prop.enum(["sm", "default", "lg"]),
    readonly: prop.boolean(),
    disabled: prop.boolean(),
    name: prop.string(
      undefined,
      "設定後改為不需 JS 的表單評分（radio 寫法），選取值以這個名稱隨表單送出；value 四捨五入為預設選取的星等，readonly 不適用（原生 radio 沒有唯讀）",
    ),
    starText: prop.string(undefined, 'radio 寫法每顆星的名稱模板，{value} 替換為星等（預設 "1 star" / "N stars"）'),
  },
  render: (p) => {
    const sizeClass = cond(and(p.size, not(eq(p.size, "default"))), t`cu-rating-${p.size}`);
    const star = (extra: Record<string, unknown> = {}) => (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="currentColor"
        stroke="currentColor"
        stroke-width="1"
        stroke-linecap="round"
        stroke-linejoin="round"
        {...extra}
      >
        <polygon points={STAR_POINTS} />
      </svg>
    );
    return when(
      p.name,
      <div class={cx("cu-rating", sizeClass, UserClass)} role="radiogroup" aria-label={overridable("Rating")} {...Rest}>
        {range(1, p.max, (n) => (
          <label class="cu-rating-label">
            <input
              type="radio"
              class="cu-rating-input"
              name={p.name}
              value={n}
              aria-label={cond(
                p.starText,
                replace(p.starText, "{value}", str(n)),
                cond(eq(n, 1), "1 star", t`${n} stars`),
              )}
              checked={eq(n, round(p.value))}
              disabled={p.disabled}
            />
            {star({ "aria-hidden": "true" })}
          </label>
        ))}
      </div>,
      <div
        class={cx(
          "cu-rating",
          sizeClass,
          toggle("cu-rating-readonly", p.readonly),
          toggle("cu-rating-disabled", p.disabled),
          UserClass,
        )}
        role="img"
        aria-label={overridable(t`${p.value} out of ${p.max} stars`)}
        {...Rest}
      >
        {range(1, p.max, (n) => {
          const filled = lte(n, floor(p.value));
          const half = and(not(filled), lt(minus(n, 1), p.value));
          return (
            <span
              class={cx("cu-rating-item", toggle("cu-rating-item-active", filled), toggle("cu-rating-item-half", half))}
            >
              {star()}
              {when(half, star({ style: "clip-path: inset(0 50% 0 0); position: absolute; top: 0; left: 0;" }))}
            </span>
          );
        })}
      </div>,
    );
  },
});

export const HeaderMobileNav = defineComponent({
  name: "HeaderMobileNav",
  blade: "header.mobile-nav",
  props: {
    id: required(prop.string()),
    label: prop.string("Navigation menu"),
    clone: prop.boolean(false),
    breakpoint: prop.enum(
      ["sm", "md", "lg", "xl", "always"],
      "md",
      "Breakpoint at/above which the panel + backdrop are fully removed (display:none). Should match the paired HeaderMobileToggle.",
    ),
  },
  slots: ["header", "brand"],
  render: (p) => (
    <>
      <div
        id={p.id}
        class={cx(
          "cu-header-mobile-backdrop",
          cond(eq(p.breakpoint, "always"), "", t`cu-header-mobile-backdrop-${p.breakpoint}`),
          UserClass,
        )}
        data-cu-mobile-nav
        hidden
      ></div>
      <nav
        id={t`${p.id}-panel`}
        class={cx(
          "cu-header-mobile-nav",
          cond(eq(p.breakpoint, "always"), "", t`cu-header-mobile-nav-${p.breakpoint}`),
        )}
        data-cu-mobile-nav-panel={p.id}
        data-cu-mobile-nav-clone={cond(p.clone, "")}
        role="dialog"
        aria-modal="true"
        aria-label={p.label}
        hidden
        {...Rest}
      >
        <div class="cu-header-mobile-header">
          <Slot name="header">
            <span class="text-base font-semibold tracking-tight">
              <Slot name="brand" />
            </span>
          </Slot>
          <button data-cu-mobile-nav-close class="cu-header-mobile-close" aria-label="Close menu">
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
            <span class="sr-only">Close</span>
          </button>
        </div>
        <div class="cu-header-mobile-content">
          <Slot />
        </div>
      </nav>
    </>
  ),
});
