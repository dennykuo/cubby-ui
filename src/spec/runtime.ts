/**
 * 元件規格的撰寫 API（建置時執行，產生 IR；見 ir.ts）。
 *
 * 規格以 TSX 撰寫，但 JSX 不是在執行期渲染：`h()` 建出 IR 節點，`render(p)` 拿到的 props 是「符號」
 * （Sym），只能用這裡的白名單 helper 組合成運算式，因此每個 emitter 都能確定地翻譯成 JS（Astro）或 PHP（Blade）。
 *
 * ```tsx
 * export const Badge = defineComponent({
 *   name: "Badge",
 *   blade: "badge",
 *   props: { variant: prop.enum(["default", "secondary"], "default") },
 *   render: (p) => (
 *     <span class={cx("cu-badge", t`cu-badge-${p.variant}`, UserClass)} {...Rest}>
 *       <Slot />
 *     </span>
 *   ),
 * });
 * ```
 */
import type {
  Attr,
  AttrValue,
  BinaryOp,
  ClassItem,
  ComponentSpec,
  Expr,
  Literal,
  Node,
  PropSpec,
  PropType,
} from "./ir";

const EXPR = Symbol.for("cubby.spec.expr");

/** 符號值：代表 prop、迴圈變數或運算式 */
export interface Sym {
  readonly [EXPR]: Expr;
}
/** 可轉成運算式的值 */
export type Val = Sym | Literal;

function sym(expr: Expr): Sym {
  return { [EXPR]: expr } as Sym;
}
export function isSym(v: unknown): v is Sym {
  return typeof v === "object" && v !== null && EXPR in (v as object);
}
export function toExpr(v: Val | undefined): Expr {
  if (isSym(v)) return v[EXPR];
  if (v === undefined) return { k: "lit", v: null };
  if (typeof v === "object" && v !== null) throw new Error(`規格錯誤：無法轉成運算式的值 ${JSON.stringify(v)}`);
  return { k: "lit", v: v as Literal };
}

// ── props ────────────────────────────────────────────────

interface PropBuilder {
  type: PropType;
  values?: Literal[];
  default?: Literal | Literal[];
  tsType?: string;
  doc?: string;
  required?: boolean;
}
export const prop = {
  string: (def?: string, doc?: string): PropBuilder => ({ type: "string", default: def, doc }),
  number: (def?: number, doc?: string): PropBuilder => ({ type: "number", default: def, doc }),
  boolean: (def?: boolean, doc?: string): PropBuilder => ({ type: "boolean", default: def, doc }),
  enum: <T extends Literal>(values: readonly T[], def?: T, doc?: string): PropBuilder => ({
    type: "enum",
    values: values.slice(),
    default: def,
    doc,
  }),
  strings: (def?: string[], doc?: string): PropBuilder => ({ type: "string[]", default: def, doc }),
};
/** 覆寫 Astro 端的 TypeScript 型別（例如引用 src/types.ts 的別名） */
export function typed(builder: PropBuilder, tsType: string): PropBuilder {
  return { ...builder, tsType };
}
/** 必填 prop：required(prop.string()) */
export function required(builder: PropBuilder): PropBuilder {
  return { ...builder, required: true };
}

// ── 運算式 helper ─────────────────────────────────────────

const bin = (op: BinaryOp) => (a: Val, b: Val) => sym({ k: "bin", op, a: toExpr(a), b: toExpr(b) });
export const eq = bin("===");
export const neq = bin("!==");
export const lt = bin("<");
export const lte = bin("<=");
export const gt = bin(">");
export const gte = bin(">=");
export const plus = bin("+");
export const minus = bin("-");
export const times = bin("*");
/** a ?? b */
export const nullish = bin("??");
export function and(...vals: Val[]): Sym {
  return vals.reduce((acc, v) => sym({ k: "bin", op: "&&", a: toExpr(acc), b: toExpr(v) })) as Sym;
}
export function or(...vals: Val[]): Sym {
  return vals.reduce((acc, v) => sym({ k: "bin", op: "||", a: toExpr(acc), b: toExpr(v) })) as Sym;
}
export function not(v: Val): Sym {
  return sym({ k: "not", a: toExpr(v) });
}
/** test ? a : b（b 省略時為 null） */
export function cond(test: Val, a: Val, b: Val = null): Sym {
  return sym({ k: "cond", test: toExpr(test), then: toExpr(a), else: toExpr(b) });
}
const call =
  (fn: "round" | "floor" | "min" | "max" | "lower" | "replace" | "string" | "length") =>
  (...args: Val[]) =>
    sym({ k: "call", fn, args: args.map(toExpr) });
export const round = call("round");
export const floor = call("floor");
/** 陣列長度 */
export const length = call("length");
export const min = call("min");
export const max = call("max");
export const lower = call("lower");
/** 字串取代全部（replace(subject, search, replacement)） */
export const replace = call("replace");
export const str = call("string");
export function clamp(v: Val, lo: Val, hi: Val): Sym {
  return min(hi, max(lo, v));
}
export function array(items: Val[]): Sym {
  return sym({ k: "array", items: items.map(toExpr) });
}
/** 樣板字串：t`cu-button-${p.variant}` */
export function t(strings: TemplateStringsArray, ...vals: Val[]): Sym {
  const parts: Expr[] = [];
  strings.forEach((s, i) => {
    if (s) parts.push({ k: "lit", v: s });
    if (i < vals.length) parts.push(toExpr(vals[i]));
  });
  return sym({ k: "concat", parts });
}
/**
 * 依值對應：match(p.size, { default: "cu-button-md" }, (s) => t`cu-button-${s}`)。
 * fallback 為值或函式；省略時為 null。
 */
export function match(v: Sym, map: Record<string, Val>, fallback?: Val | ((v: Sym) => Val)): Sym {
  let result: Val = typeof fallback === "function" ? fallback(v) : (fallback ?? null);
  Object.keys(map)
    .reverse()
    .forEach((key) => {
      result = cond(eq(v, key), map[key], result);
    });
  return result as Sym;
}

// ── class / 屬性標記 ──────────────────────────────────────

const CLASS = Symbol.for("cubby.spec.class");
export interface ClassList {
  readonly [CLASS]: ClassItem[];
}
/** 使用者傳入的 class 合併位置 */
export const UserClass = { [CLASS]: [{ k: "user" }] } as ClassList;
/** 條件 class：when 為真時輸出 cls */
export function toggle(cls: Val, when: Val): ClassList {
  return { [CLASS]: [{ k: "toggle", cls: toExpr(cls), when: toExpr(when) }] } as ClassList;
}
type ClassArg = string | Sym | ClassList | null | undefined | false;
/** 組合 class：字串（可含多個）、符號（動態，空值時不輸出）、toggle()、UserClass */
export function cx(...items: ClassArg[]): ClassList {
  const out: ClassItem[] = [];
  items.forEach((item) => {
    if (item === null || item === undefined || item === false) return;
    if (typeof item === "string")
      item
        .split(/\s+/)
        .filter(Boolean)
        .forEach((cls) => out.push({ k: "static", cls }));
    else if (isSym(item)) out.push({ k: "dyn", expr: item[EXPR] });
    else out.push(...(item as ClassList)[CLASS]);
  });
  return { [CLASS]: out } as ClassList;
}
function isClassList(v: unknown): v is ClassList {
  return typeof v === "object" && v !== null && CLASS in (v as object);
}

/** 其餘屬性（Astro `{...rest}` / Blade `$attributes`）落在這個元素：`<div {...Rest}>`（位置即屬性順序） */
export const Rest = { __rest: true } as const;
/** 使用者可覆寫的預設屬性值：`aria-label={overridable("Rating")}` */
const OVERRIDABLE = Symbol.for("cubby.spec.overridable");
export function overridable(v: Val): { [OVERRIDABLE]: Val } {
  return { [OVERRIDABLE]: v };
}

// ── JSX ───────────────────────────────────────────────────

const SLOT = Symbol.for("cubby.spec.slot");
const FRAGMENT = Symbol.for("cubby.spec.fragment");
const DYNAMIC = Symbol.for("cubby.spec.dynamic");
/** 預設或具名 slot：`<Slot />`、`<Slot name="nav" />`（子節點為 fallback） */
export const Slot = SLOT as unknown as (props: { name?: string; children?: unknown }) => unknown;
export const Fragment = FRAGMENT as unknown as (props: { children?: unknown }) => unknown;
/** 動態標籤：`<Dynamic tag={t`h${p.level}`}>` */
export const Dynamic = DYNAMIC as unknown as (props: { tag: Val; [attr: string]: unknown }) => unknown;

function isNode(v: unknown): v is Node {
  return typeof v === "object" && v !== null && typeof (v as Node).k === "string" && !isSym(v);
}
function toChildren(children: unknown[]): Node[] {
  const out: Node[] = [];
  const visit = (c: unknown) => {
    if (c === null || c === undefined || c === false || c === true) return;
    if (Array.isArray(c)) return c.forEach(visit);
    if (typeof c === "string" || typeof c === "number") return void out.push({ k: "text", v: String(c) });
    if (isSym(c)) return void out.push({ k: "out", expr: c[EXPR] });
    if (isNode(c)) return void out.push(c);
    throw new Error(`規格錯誤：無法作為子節點的值 ${JSON.stringify(c)}`);
  };
  children.forEach(visit);
  return out;
}

function toAttrs(props: Record<string, unknown>): { attrs: Attr[]; rest: boolean; restAt?: number } {
  const attrs: Attr[] = [];
  let rest = false;
  let restAt: number | undefined;
  for (const key of Object.keys(props)) {
    let value = props[key];
    if (key === "__rest") {
      rest = true;
      restAt = attrs.length;
      continue;
    }
    if (key === "children" || key === "tag") continue;
    let isOverridable = false;
    if (typeof value === "object" && value !== null && OVERRIDABLE in (value as object)) {
      isOverridable = true;
      value = (value as { [OVERRIDABLE]: Val })[OVERRIDABLE];
    }
    let attrValue: AttrValue | null;
    if (key === "class") {
      if (typeof value === "string") attrValue = { k: "class", items: cx(value)[CLASS] };
      else if (isClassList(value)) attrValue = { k: "class", items: value[CLASS] };
      else if (isSym(value)) attrValue = { k: "class", items: [{ k: "dyn", expr: value[EXPR] }] };
      else throw new Error("規格錯誤：class 需為字串、符號或 cx()");
    } else if (key === "style") {
      attrValue = typeof value === "string" ? { k: "static", v: value } : { k: "style", expr: toExpr(value as Val) };
    } else if (value === true) attrValue = { k: "bool" };
    else if (value === false || value === null || value === undefined) attrValue = null;
    else if (typeof value === "string" || typeof value === "number") attrValue = { k: "static", v: String(value) };
    else if (isSym(value)) attrValue = { k: "expr", expr: value[EXPR] };
    else throw new Error(`規格錯誤：屬性 ${key} 的值無法轉換`);
    if (attrValue) attrs.push({ name: key, value: attrValue, ...(isOverridable ? { overridable: true } : {}) });
  }
  return { attrs, rest, restAt };
}

export function h(tag: unknown, props: Record<string, unknown> | null, ...children: unknown[]): Node | Node[] {
  const p = props || {};
  const kids = toChildren(children);
  if (tag === FRAGMENT) return kids;
  if (tag === SLOT) return { k: "slot", name: p.name as string | undefined, fallback: kids };
  if (typeof tag === "string" || tag === DYNAMIC) {
    const { attrs, rest, restAt } = toAttrs(p);
    const t = tag === DYNAMIC ? toExpr(p.tag as Val) : (tag as string);
    return { k: "el", tag: t, attrs, children: kids, rest, ...(rest ? { restAt } : {}) };
  }
  if (typeof tag === "object" && tag !== null && "blade" in (tag as object)) {
    const spec = tag as ComponentSpec;
    const refProps: Record<string, Expr> = {};
    Object.keys(p).forEach((key) => {
      if (key !== "children") refProps[key] = toExpr(p[key] as Val);
    });
    return { k: "comp", spec, props: refProps, children: kids };
  }
  throw new Error(`規格錯誤：不支援的 JSX 標籤 ${String(tag)}`);
}

// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace h {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  export namespace JSX {
    export type Element = any;
    export type ElementType = any;
    export interface IntrinsicElements {
      [tag: string]: any;
    }
    export interface ElementChildrenAttribute {
      children: object;
    }
  }
}

// ── 條件與迴圈 ────────────────────────────────────────────

/** 條件區塊：when(test, <a/>, <b/>) */
export function when(test: Val, then: unknown, otherwise?: unknown): Node {
  return { k: "if", test: toExpr(test), then: toChildren([then]), else: toChildren([otherwise]) };
}

let localCounter = 0;
/** 走訪陣列：each(p.swatches, (item, i) => <span>{item}</span>) */
export function each(items: Val, render: (item: Sym, index: Sym) => unknown): Node {
  const n = ++localCounter;
  const as = n === 1 ? "item" : `item${n}`;
  const index = n === 1 ? "index" : `index${n}`;
  const body = toChildren([render(sym({ k: "local", name: as }), sym({ k: "local", name: index }))]);
  return { k: "each", items: toExpr(items), as, index, body };
}
/** 整數範圍 from..to（含）：range(1, p.max, (i) => …) */
export function range(from: number, to: Val, render: (i: Sym) => unknown): Node {
  const n = ++localCounter;
  const as = n === 1 ? "i" : `i${n}`;
  const body = toChildren([render(sym({ k: "local", name: as }))]);
  return { k: "each", items: toExpr(to), as, body, range: { from } };
}

// ── 元件 ──────────────────────────────────────────────────

type PropsOf<P extends Record<string, PropBuilder>> = { [K in keyof P]: Sym };

export interface DefineOptions<P extends Record<string, PropBuilder>> {
  name: string;
  blade: string;
  props?: P;
  slots?: string[];
  htmlAttributes?: { element: string; omit?: string[] };
  typeImports?: string[];
  doc?: string;
  render: (p: PropsOf<P>) => unknown;
}

/**
 * 元件規格。型別上附加呼叫簽章，讓規格能直接當成 JSX 標籤引用其他元件（`<Calendar min={p.min} />`）；
 * 執行期不會被呼叫（h() 依 blade 欄位辨識為元件引用）。
 */
export type SpecComponent = ComponentSpec & ((props: Record<string, unknown>) => unknown);

export function defineComponent<P extends Record<string, PropBuilder>>(options: DefineOptions<P>): SpecComponent {
  localCounter = 0;
  const props: PropSpec[] = Object.keys(options.props || {}).map((name) => ({ name, ...(options.props as P)[name] }));
  const p = {} as PropsOf<P>;
  props.forEach((spec) => ((p as Record<string, Sym>)[spec.name] = sym({ k: "prop", name: spec.name })));
  const root = toChildren([options.render(p)]);
  return {
    name: options.name,
    blade: options.blade,
    props,
    root,
    ...(options.slots ? { slots: options.slots } : {}),
    ...(options.htmlAttributes ? { htmlAttributes: options.htmlAttributes } : {}),
    ...(options.typeImports ? { typeImports: options.typeImports } : {}),
    ...(options.doc ? { doc: options.doc } : {}),
  } as SpecComponent;
}

/**
 * Simple 模式（大多數子元件）：`<tag class="base + 使用者 class" 靜態屬性 {...rest}><slot /></tag>`。
 * attrs 的值為 true 時輸出布林屬性（例如 data-cu-dropdown）；restFirst 為 true 時其餘屬性排在靜態屬性之前
 * （使用者傳入同名屬性時以使用者的為準）。
 */
export function simple(
  name: string,
  blade: string,
  cls: string,
  tag = "div",
  attrs: Record<string, string | true> = {},
  restFirst = false,
): SpecComponent {
  return defineComponent({
    name,
    blade,
    render: () =>
      h(
        tag,
        restFirst ? { class: cx(cls, UserClass), ...Rest, ...attrs } : { class: cx(cls, UserClass), ...attrs, ...Rest },
        tag === "input" ? null : h(Slot, null),
      ),
  });
}
