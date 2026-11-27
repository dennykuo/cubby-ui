/**
 * emitter 共用：命名轉換、HTML 元素分類、運算式型別推斷。
 */
import type { ComponentSpec, Expr, Node, PropSpec } from "./ir";

/** kebab / 含連字號的名稱 → camelCase（Blade 以 camelCase 變數接收 kebab 屬性） */
export function camel(name: string): string {
  return name.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
}
/** camelCase → kebab-case（Blade 元件屬性） */
export function kebab(name: string): string {
  return name.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
}

export const VOID_ELEMENTS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "source",
  "track",
  "wbr",
]);
/** SVG 中沒有子節點時可自閉合的元素 */
export const SVG_SELF_CLOSING = new Set([
  "path",
  "circle",
  "rect",
  "line",
  "polyline",
  "polygon",
  "ellipse",
  "use",
  "stop",
]);

/**
 * Astro 5 的屬性輸出規則（astro/dist/runtime/server/render/util.js 的 addAttribute）：
 * null / undefined 省略；HTML 布林屬性為真時只輸出名稱、為假時省略；空字串只輸出名稱；
 * 其餘屬性（含 aria-*、data-*）一律輸出字串值，因此 true / false 輸出 `="true"` / `="false"`。
 */
const HTML_BOOLEAN = new Set([
  "muted",
  "allowfullscreen",
  "async",
  "autofocus",
  "autoplay",
  "checked",
  "controls",
  "default",
  "defer",
  "disabled",
  "disablepictureinpicture",
  "disableremoteplayback",
  "formnovalidate",
  "hidden",
  "inert",
  "loop",
  "nomodule",
  "novalidate",
  "open",
  "playsinline",
  "readonly",
  "required",
  "reversed",
  "scoped",
  "seamless",
  "selected",
  "itemscope",
]);
/** 子節點不可加入縮排空白的元素（空白有意義） */
export const PRESERVE_WHITESPACE = new Set(["pre", "textarea"]);

export function isBooleanAttr(name: string): boolean {
  return HTML_BOOLEAN.has(name.toLowerCase());
}

export type ExprType = "boolean" | "string" | "number" | "array" | "nullable";

/**
 * 推斷運算式的值型別（決定屬性 / class 的輸出方式）；無法確定非空時為 nullable。
 */
export function inferType(e: Expr, props: PropSpec[]): ExprType {
  switch (e.k) {
    case "lit":
      if (e.v === null) return "nullable";
      return typeof e.v === "boolean" ? "boolean" : typeof e.v === "number" ? "number" : "string";
    case "prop": {
      const p = props.find((x) => x.name === e.name);
      if (!p) throw new Error(`規格錯誤：未宣告的 prop「${e.name}」`);
      if (p.type === "boolean") return "boolean";
      if (p.default === undefined || p.default === null) return "nullable";
      if (p.type === "string[]") return "array";
      if (p.type === "number") return "number";
      if (p.type === "enum") return typeof p.default === "number" ? "number" : "string";
      return "string";
    }
    case "local":
      // range() 的變數為數字（命名為 i / i2…），each() 的項目為字串
      return /^i\d*$/.test(e.name) || /^index\d*$/.test(e.name) ? "number" : "string";
    case "concat":
      return "string";
    case "bin":
      if (["===", "!==", "<", "<=", ">", ">="].includes(e.op)) return "boolean";
      if (e.op === "&&" || e.op === "||") {
        const a = inferType(e.a, props);
        const b = inferType(e.b, props);
        return a === "boolean" && b === "boolean" ? "boolean" : "nullable";
      }
      if (e.op === "??") {
        const b = inferType(e.b, props);
        return b === "nullable" ? "nullable" : b;
      }
      return "number";
    case "not":
      return "boolean";
    case "cond": {
      const a = inferType(e.then, props);
      const b = inferType(e.else, props);
      if (a === b) return a;
      return "nullable";
    }
    case "call":
      return ["round", "floor", "min", "max", "length"].includes(e.fn) ? "number" : "string";
    case "array":
      return "array";
  }
}

/** 走訪所有節點 */
export function walk(nodes: Node[], visit: (n: Node) => void): void {
  nodes.forEach((n) => {
    visit(n);
    if (n.k === "el" || n.k === "comp") walk(n.children, visit);
    else if (n.k === "if") {
      walk(n.then, visit);
      walk(n.else, visit);
    } else if (n.k === "each") walk(n.body, visit);
    else if (n.k === "slot") walk(n.fallback, visit);
  });
}

/**
 * 規格中使用 user class 與 Rest 的情形。條件分支（when）的各分支可以各有一組 UserClass / Rest，
 * 因此只檢查同一元素上的組合是否合理。
 */
export function analyze(spec: ComponentSpec) {
  let userClass = false;
  let rest = false;
  let restHasUserClass = false;
  const refs = new Set<ComponentSpec>();
  walk(spec.root, (n) => {
    if (n.k === "comp") refs.add(n.spec);
    if (n.k !== "el") return;
    const hasUser = n.attrs.some((a) => a.value.k === "class" && a.value.items.some((i) => i.k === "user"));
    if (hasUser) userClass = true;
    if (n.rest) rest = true;
    if (hasUser && n.rest) restHasUserClass = true;
    n.attrs.forEach((a) => {
      if (a.overridable && !n.rest)
        throw new Error(`規格錯誤（${spec.name}）：overridable 屬性 ${a.name} 只能放在接收 Rest 的元素上`);
    });
  });
  return { userClass, rest, restHasUserClass, refs: Array.from(refs) };
}
