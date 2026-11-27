/**
 * 元件規格的中介表示（IR）。
 *
 * 元件規格（src/components/spec/*.spec.tsx）在建置時執行，產生這份 IR；各 emitter（emit-astro.ts、
 * emit-blade.ts、metadata）把 IR 翻譯成各自的目標語言。IR 只包含所有目標都能確定翻譯的能力：
 * 新增 IR 節點或運算時，每個 emitter 都必須實作，不支援的組合在建置時直接失敗（不靜默略過）。
 */

export type Literal = string | number | boolean | null;

/** 運算式（只允許白名單運算，讓每個目標都能確定地翻譯） */
export type Expr =
  | { k: "lit"; v: Literal }
  | { k: "prop"; name: string }
  | { k: "local"; name: string }
  | { k: "concat"; parts: Expr[] }
  | { k: "bin"; op: BinaryOp; a: Expr; b: Expr }
  | { k: "not"; a: Expr }
  | { k: "cond"; test: Expr; then: Expr; else: Expr }
  | { k: "call"; fn: CallName; args: Expr[] }
  | { k: "array"; items: Expr[] };

export type BinaryOp = "===" | "!==" | "<" | "<=" | ">" | ">=" | "&&" | "||" | "??" | "+" | "-" | "*";
export type CallName = "round" | "floor" | "min" | "max" | "lower" | "replace" | "string" | "length";

/** class 清單的一項 */
export type ClassItem =
  | { k: "static"; cls: string }
  /** 動態 class（值為 null / undefined / false / "" 時不輸出） */
  | { k: "dyn"; expr: Expr }
  /** 條件 class：when 為真時輸出 cls */
  | { k: "toggle"; cls: Expr; when: Expr }
  /** 使用者傳入的 class 合併在這裡 */
  | { k: "user" };

export type AttrValue =
  | { k: "static"; v: string }
  /** 布林屬性（只有名稱，例如 hidden、data-cu-calendar） */
  | { k: "bool" }
  | { k: "expr"; expr: Expr }
  | { k: "class"; items: ClassItem[] }
  /** 元件自身的 style；在接收其餘屬性（rest）的元素上與使用者的 style 合併 */
  | { k: "style"; expr: Expr };

export interface Attr {
  name: string;
  value: AttrValue;
  /** 使用者傳入同名屬性時以使用者的為準（例如 Rating 的預設 aria-label） */
  overridable?: boolean;
}

export interface ElementNode {
  k: "el";
  tag: string | Expr;
  attrs: Attr[];
  children: Node[];
  /** 其餘屬性（Astro `{...rest}` / Blade `$attributes`）落在這個元素；restAt 為它在 attrs 中的位置 */
  rest: boolean;
  restAt?: number;
}

export interface ComponentRefNode {
  k: "comp";
  spec: ComponentSpec;
  props: Record<string, Expr>;
  children: Node[];
}

export type Node =
  | ElementNode
  | { k: "text"; v: string }
  /** 輸出運算式（跳脫 HTML） */
  | { k: "out"; expr: Expr }
  | { k: "slot"; name?: string; fallback: Node[] }
  | { k: "if"; test: Expr; then: Node[]; else: Node[] }
  /** 迴圈：items 為陣列運算式；range 時 items 為上限（含），從 from 開始 */
  | { k: "each"; items: Expr; as: string; index?: string; body: Node[]; range?: { from: number } }
  | ComponentRefNode;

export type PropType = "string" | "number" | "boolean" | "enum" | "string[]";

export interface PropSpec {
  name: string;
  type: PropType;
  /** enum 的成員 */
  values?: Literal[];
  /** 預設值；undefined 代表沒有預設（Blade 為 null） */
  default?: Literal | Literal[];
  /** TypeScript 型別（覆寫自動推得的型別，例如引用 src/types.ts 的別名） */
  tsType?: string;
  /** 必填（Astro `interface Props` 不加 `?`；Blade 仍以 null 為預設，避免未傳入時變數未定義） */
  required?: boolean;
  /** 說明（文件與 AI 文件用） */
  doc?: string;
}

export interface ComponentSpec {
  /** Astro 元件名稱（PascalCase，即 src/components/ui/<name>.astro） */
  name: string;
  /** Blade 元件名稱（`<x-cu.${blade}>`，例如 "card.header"） */
  blade: string;
  props: PropSpec[];
  /** 具名 slot（預設 slot 不需列出） */
  slots?: string[];
  /** 原生元素屬性型別（Astro `interface Props extends HTMLAttributes<"input">`），omit 為與自訂 prop 衝突的原生屬性 */
  htmlAttributes?: { element: string; omit?: string[] };
  /** 不接受 class（沒有 user class 位置）時為 false；預設由模板推得 */
  doc?: string;
  /** 額外的 Astro 型別 import（例如 `import type { FeedbackVariant } from "../../types";`） */
  typeImports?: string[];
  root: Node[];
}
