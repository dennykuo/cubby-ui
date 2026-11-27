/**
 * IR → Astro 元件（src/components/ui/<Name>.astro）。
 */
import type { Attr, ClassItem, ComponentSpec, ElementNode, Expr, Literal, Node, PropSpec } from "./ir";
import { PRESERVE_WHITESPACE, SVG_SELF_CLOSING, VOID_ELEMENTS, analyze, camel } from "./emit-shared";

export const GENERATED_HEADER = "Generated from src/components/spec — do not edit (npm run spec:build)";

interface Ctx {
  spec: ComponentSpec;
  /** 目前輸出的元素接收 Rest 且有 style（與使用者 style 合併） */
  restStyle?: boolean;
  /** 在 <pre> 等保留空白的元素內 */
  preserve?: boolean;
  /** prop 名稱 → JS 識別字 */
  ids: Map<string, string>;
  /** overridable 屬性 → 接收使用者值的識別字 */
  overrides: Map<string, string>;
}

function jsLiteral(v: Literal | Literal[] | undefined): string {
  if (v === undefined || v === null) return "undefined";
  return JSON.stringify(v);
}

export function js(e: Expr, ctx: Ctx): string {
  switch (e.k) {
    case "lit":
      return e.v === null ? "undefined" : JSON.stringify(e.v);
    case "prop": {
      const id = ctx.ids.get(e.name);
      if (!id) throw new Error(`規格錯誤（${ctx.spec.name}）：未宣告的 prop「${e.name}」`);
      return id;
    }
    case "local":
      return e.name;
    case "concat":
      return (
        "`" +
        e.parts
          .map((p) =>
            p.k === "lit" && typeof p.v === "string"
              ? p.v.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${")
              : "${" + js(p, ctx) + "}",
          )
          .join("") +
        "`"
      );
    case "bin":
      return `(${js(e.a, ctx)} ${e.op} ${js(e.b, ctx)})`;
    case "not":
      return `!${js(e.a, ctx)}`;
    case "cond":
      return `(${js(e.test, ctx)} ? ${js(e.then, ctx)} : ${js(e.else, ctx)})`;
    case "call": {
      const a = e.args.map((x) => js(x, ctx));
      switch (e.fn) {
        case "round":
          return `Math.round(${a[0]})`;
        case "floor":
          return `Math.floor(${a[0]})`;
        case "length":
          return `${a[0]}.length`;
        case "min":
          return `Math.min(${a.join(", ")})`;
        case "max":
          return `Math.max(${a.join(", ")})`;
        case "lower":
          return `String(${a[0]}).toLowerCase()`;
        case "replace":
          return `String(${a[0]}).split(${a[1]}).join(${a[2]})`;
        case "string":
          return `String(${a[0]})`;
      }
      break;
    }
    case "array":
      return `[${e.items.map((x) => js(x, ctx)).join(", ")}]`;
  }
  throw new Error(`規格錯誤（${ctx.spec.name}）：Astro emitter 不支援的運算式 ${JSON.stringify(e)}`);
}

function tsType(p: PropSpec): string {
  if (p.tsType) return p.tsType;
  switch (p.type) {
    case "string":
      return "string";
    case "number":
      return "number";
    case "boolean":
      return "boolean";
    case "string[]":
      return "string[]";
    case "enum":
      return (p.values || []).map((v) => JSON.stringify(v)).join(" | ");
  }
}

const escapeAttr = (v: string) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const escapeText = (v: string) =>
  v
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\{/g, "&#123;")
    .replace(/\}/g, "&#125;");

function classValue(items: ClassItem[], ctx: Ctx): string {
  const onlyStatic = items.every((i) => i.k === "static");
  if (onlyStatic) return `class="${items.map((i) => (i as { cls: string }).cls).join(" ")}"`;
  const parts = items.map((i) => {
    switch (i.k) {
      case "static":
        return JSON.stringify(i.cls);
      case "dyn":
        return js(i.expr, ctx);
      case "toggle":
        return `(${js(i.when, ctx)} ? ${js(i.cls, ctx)} : undefined)`;
      case "user":
        return "className";
    }
  });
  return `class:list={[${parts.join(", ")}]}`;
}

function attr(a: Attr, ctx: Ctx): string {
  const v = a.value;
  if (a.overridable) {
    const id = ctx.overrides.get(a.name)!;
    const fallback = v.k === "static" ? JSON.stringify(v.v) : v.k === "expr" ? js(v.expr, ctx) : "undefined";
    return `${a.name}={${id} ?? ${fallback}}`;
  }
  switch (v.k) {
    case "static":
      return `${a.name}="${escapeAttr(v.v)}"`;
    case "bool":
      return a.name;
    case "expr":
      return `${a.name}={${js(v.expr, ctx)}}`;
    case "style":
      // 接收 Rest 的元素：與使用者的 style 合併（否則同一元素會有兩個 style 屬性，使用者的被忽略）
      if (ctx.restStyle) return `style={[${js(v.expr, ctx)}, userStyle].filter(Boolean).join("; ")}`;
      return `style={${js(v.expr, ctx)}}`;
    case "class":
      // 只有一個動態值（沒有固定 class、沒有使用者 class）：與一般屬性相同，空值時不輸出
      if (v.items.length === 1 && v.items[0].k === "dyn") return `class={${js(v.items[0].expr, ctx)}}`;
      return classValue(v.items, ctx);
  }
}

function element(n: ElementNode, ctx: Ctx, indent: string): string {
  const tag = typeof n.tag === "string" ? n.tag : "Tag";
  const attrs = n.attrs.map((a) => attr(a, { ...ctx, restStyle: n.rest && a.value.k === "style" }));
  if (n.rest) attrs.splice(n.restAt ?? attrs.length, 0, "{...rest}");
  const open = `<${tag}${attrs.length ? " " + attrs.join(" ") : ""}`;
  if (typeof n.tag === "string" && VOID_ELEMENTS.has(n.tag)) return `${indent}${open} />`;
  if (n.children.length === 0) {
    if (typeof n.tag === "string" && SVG_SELF_CLOSING.has(n.tag)) return `${indent}${open} />`;
    return `${indent}${open}></${tag}>`;
  }
  // <textarea> 的內容是 RCDATA：Astro 編譯器會把裡面的 <slot /> 當成純文字，改以 set:html 輸出 slot 內容
  if (n.tag === "textarea") {
    if (n.children.length !== 1 || n.children[0].k !== "slot")
      throw new Error(`規格錯誤（${ctx.spec.name}）：<textarea> 只能包含一個 <Slot />`);
    const slotName = n.children[0].name || "default";
    return `${indent}${open} set:html={await Astro.slots.render(${JSON.stringify(slotName)})}></${tag}>`;
  }
  const preserve = ctx.preserve || (typeof n.tag === "string" && PRESERVE_WHITESPACE.has(n.tag));
  return `${indent}${open}>${children(n.children, { ...ctx, preserve }, indent)}</${tag}>`;
}

/** 子節點含文字（或在 <pre> 內）時同一行輸出（不額外加空白），否則每個子節點一行 */
function children(nodes: Node[], ctx: Ctx, indent: string): string {
  const inline = ctx.preserve || nodes.some((c) => c.k === "text" || c.k === "out");
  if (inline) return nodes.map((c) => node(c, ctx, "")).join("");
  const inner = indent + "  ";
  return "\n" + nodes.map((c) => node(c, ctx, inner)).join("\n") + "\n" + indent;
}

function fragment(nodes: Node[], ctx: Ctx, indent: string): string {
  if (nodes.length === 0) return "null";
  if (nodes.length === 1 && nodes[0].k === "el")
    return "(\n" + node(nodes[0], ctx, indent + "  ") + "\n" + indent + ")";
  return (
    "(\n" +
    indent +
    "  <>\n" +
    nodes.map((c) => node(c, ctx, indent + "    ")).join("\n") +
    "\n" +
    indent +
    "  </>\n" +
    indent +
    ")"
  );
}

function node(n: Node, ctx: Ctx, indent: string): string {
  switch (n.k) {
    case "el":
      return element(n, ctx, indent);
    case "text":
      return indent + escapeText(n.v);
    case "out":
      return `${indent}{${js(n.expr, ctx)}}`;
    case "slot": {
      const name = n.name ? ` name="${n.name}"` : "";
      if (n.fallback.length === 0) return `${indent}<slot${name} />`;
      return `${indent}<slot${name}>${children(n.fallback, ctx, indent)}</slot>`;
    }
    case "if":
      return `${indent}{${js(n.test, ctx)} ? ${fragment(n.then, ctx, indent)} : ${fragment(n.else, ctx, indent)}}`;
    case "each": {
      const body = fragment(n.body, ctx, indent);
      if (n.range) {
        return `${indent}{Array.from({ length: Math.max(0, ${js(n.items, ctx)} - ${n.range.from} + 1) }, (_, k) => k + ${n.range.from}).map((${n.as}) => ${body})}`;
      }
      return `${indent}{(${js(n.items, ctx)} || []).map((${n.as}${n.index ? ", " + n.index : ""}) => ${body})}`;
    }
    case "comp": {
      const props = Object.keys(n.props).map((k) => `${k}={${js(n.props[k], ctx)}}`);
      const open = `<${n.spec.name}${props.length ? " " + props.join(" ") : ""}`;
      if (n.children.length === 0) return `${indent}${open} />`;
      return `${indent}${open}>${children(n.children, ctx, indent)}</${n.spec.name}>`;
    }
  }
}

const RESERVED = new Set([
  "readonly",
  "class",
  "default",
  "delete",
  "for",
  "function",
  "if",
  "in",
  "new",
  "switch",
  "this",
  "typeof",
  "var",
  "void",
  "with",
  "yield",
  "let",
  "static",
  "enum",
  "await",
  "case",
  "catch",
  "const",
  "continue",
  "do",
  "else",
  "export",
  "extends",
  "finally",
  "import",
  "instanceof",
  "return",
  "super",
  "throw",
  "try",
  "while",
]);

function hasRestStyle(nodes: Node[]): boolean {
  return nodes.some((n) => {
    if (n.k === "el") return (n.rest && n.attrs.some((a) => a.value.k === "style")) || hasRestStyle(n.children);
    if (n.k === "if") return hasRestStyle(n.then) || hasRestStyle(n.else);
    if (n.k === "each") return hasRestStyle(n.body);
    if (n.k === "slot") return hasRestStyle(n.fallback);
    return false;
  });
}

export function emitAstro(spec: ComponentSpec): string {
  const info = analyze(spec);
  const ids = new Map<string, string>();
  // JS / TS 保留字（含 readonly 這類 contextual keyword）不能當成解構出來的變數名稱
  spec.props.forEach((p) => ids.set(p.name, RESERVED.has(camel(p.name)) ? camel(p.name) + "Prop" : camel(p.name)));
  const overrides = new Map<string, string>();
  const ctx: Ctx = { spec, ids, overrides };
  const overridableAttrs: Attr[] = [];
  const dynamicTags: Expr[] = [];
  const visit = (nodes: Node[]) =>
    nodes.forEach((n) => {
      if (n.k === "el") {
        // 不同條件分支可各有同名的 overridable 屬性，只解構一次
        n.attrs.forEach(
          (a) => a.overridable && !overridableAttrs.some((x) => x.name === a.name) && overridableAttrs.push(a),
        );
        if (typeof n.tag !== "string") dynamicTags.push(n.tag);
        visit(n.children);
      } else if (n.k === "if") {
        visit(n.then);
        visit(n.else);
      } else if (n.k === "each") visit(n.body);
      else if (n.k === "slot" || n.k === "comp") visit(n.k === "slot" ? n.fallback : n.children);
    });
  visit(spec.root);
  overridableAttrs.forEach((a) => overrides.set(a.name, camel(a.name) + "Attr"));
  if (dynamicTags.length > 1) throw new Error(`規格錯誤（${spec.name}）：Astro emitter 只支援一個動態標籤`);

  const lines: string[] = ["---", `// ${GENERATED_HEADER}`];
  if (spec.htmlAttributes) lines.push('import type { HTMLAttributes } from "astro/types";');
  (spec.typeImports || []).forEach((i) => lines.push(i));
  info.refs.forEach((r) => lines.push(`import ${r.name} from "./${r.name}.astro";`));
  lines.push("");

  const base = spec.htmlAttributes
    ? spec.htmlAttributes.omit && spec.htmlAttributes.omit.length
      ? ` extends Omit<HTMLAttributes<"${spec.htmlAttributes.element}">, ${spec.htmlAttributes.omit.map((o) => JSON.stringify(o)).join(" | ")}>`
      : ` extends HTMLAttributes<"${spec.htmlAttributes.element}">`
    : "";
  lines.push(`interface Props${base} {`);
  spec.props.forEach((p) => {
    if (p.doc) lines.push(`  /** ${p.doc} */`);
    const key = /^[A-Za-z_$][\w$]*$/.test(p.name) ? p.name : JSON.stringify(p.name);
    lines.push(`  ${key}${p.required ? "" : "?"}: ${tsType(p)};`);
  });
  if (!spec.htmlAttributes) {
    lines.push("  class?: string;");
    lines.push("  [key: string]: any;");
  }
  lines.push("}");
  lines.push("");

  const destructure: string[] = spec.props.map((p) => {
    const id = ids.get(p.name)!;
    const key = id === p.name ? p.name : `${JSON.stringify(p.name)}: ${id}`;
    return p.default === undefined ? key : `${key} = ${jsLiteral(p.default)}`;
  });
  overridableAttrs.forEach((a) => destructure.push(`${JSON.stringify(a.name)}: ${overrides.get(a.name)}`));
  if (info.userClass) destructure.push("class: className");
  if (hasRestStyle(spec.root)) destructure.push("style: userStyle");
  if (info.rest) destructure.push("...rest");
  if (destructure.length) lines.push(`const { ${destructure.join(", ")} } = Astro.props;`);
  if (dynamicTags.length) lines.push(`const Tag = ${js(dynamicTags[0], ctx)} as any;`);
  lines.push("---");
  lines.push("");
  spec.root.forEach((n) => lines.push(node(n, ctx, "")));
  return lines.join("\n") + "\n";
}
