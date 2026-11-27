/**
 * IR → Laravel Blade 匿名元件（dist/laravel/components/cu/**）。
 *
 * 屬性輸出比照 Astro（emit-shared.ts 的 isBooleanAttr）：false / null 省略，HTML 布林屬性與 data-* 的 true
 * 只輸出名稱，其他屬性的 true 輸出 `="true"`，讓兩個目標的 HTML 一致（tests 以 Astro 輸出為基準比對）。
 */
import type { Attr, ClassItem, ComponentSpec, ElementNode, Expr, Literal, Node } from "./ir";
import {
  PRESERVE_WHITESPACE,
  SVG_SELF_CLOSING,
  VOID_ELEMENTS,
  analyze,
  camel,
  inferType,
  isBooleanAttr,
  kebab,
} from "./emit-shared";
import { GENERATED_HEADER } from "./emit-astro";

interface Ctx {
  spec: ComponentSpec;
  /** 在 <pre> 等保留空白的元素內 */
  preserve?: boolean;
  userClass: boolean;
  /** 使用者 class 是否落在接收 Rest 的元素上（否則 Rest 元素輸出 except('class')） */
  restHasUserClass: boolean;
}

function phpString(s: string): string {
  return "'" + s.replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'";
}
function phpLiteral(v: Literal | Literal[] | undefined): string {
  if (v === undefined || v === null) return "null";
  if (Array.isArray(v)) return "[" + v.map((x) => phpLiteral(x)).join(", ") + "]";
  if (typeof v === "string") return phpString(v);
  if (typeof v === "boolean") return v ? "true" : "false";
  return String(v);
}

export function php(e: Expr, ctx: Ctx): string {
  switch (e.k) {
    case "lit":
      return phpLiteral(e.v);
    case "prop":
      if (!ctx.spec.props.some((p) => p.name === e.name))
        throw new Error(`規格錯誤（${ctx.spec.name}）：未宣告的 prop「${e.name}」`);
      return "$" + camel(e.name);
    case "local":
      return "$" + e.name;
    case "concat":
      return "(" + e.parts.map((p) => php(p, ctx)).join(" . ") + ")";
    case "bin": {
      // JS 的 || / && 回傳運算元的值；PHP 的 || / && 回傳布林。非布林運算時改用 ?: 保留 JS 的值語意
      const bothBool = inferType(e.a, ctx.spec.props) === "boolean" && inferType(e.b, ctx.spec.props) === "boolean";
      if (e.op === "||" && !bothBool) return `(${php(e.a, ctx)} ?: ${php(e.b, ctx)})`;
      if (e.op === "&&" && !bothBool) return `(${php(e.a, ctx)} ? ${php(e.b, ctx)} : ${php(e.a, ctx)})`;
      // 數值比較：PHP 的 round() / floor() 回傳 float，=== 會因 int / float 不同而失敗
      const numeric = inferType(e.a, ctx.spec.props) === "number" || inferType(e.b, ctx.spec.props) === "number";
      if (numeric && e.op === "===") return `(${php(e.a, ctx)} == ${php(e.b, ctx)})`;
      if (numeric && e.op === "!==") return `(${php(e.a, ctx)} != ${php(e.b, ctx)})`;
      return `(${php(e.a, ctx)} ${e.op} ${php(e.b, ctx)})`;
    }
    case "not":
      return `!${php(e.a, ctx)}`;
    case "cond":
      return `(${php(e.test, ctx)} ? ${php(e.then, ctx)} : ${php(e.else, ctx)})`;
    case "call": {
      const a = e.args.map((x) => php(x, ctx));
      switch (e.fn) {
        case "round":
          return `round(${a[0]})`;
        case "floor":
          return `floor(${a[0]})`;
        case "length":
          return `count(${a[0]} ?? [])`;
        case "min":
          return `min(${a.join(", ")})`;
        case "max":
          return `max(${a.join(", ")})`;
        case "lower":
          return `strtolower((string) ${a[0]})`;
        case "replace":
          return `str_replace(${a[1]}, ${a[2]}, (string) ${a[0]})`;
        case "string":
          return `((string) ${a[0]})`;
      }
      break;
    }
    case "array":
      return "[" + e.items.map((x) => php(x, ctx)).join(", ") + "]";
  }
  throw new Error(`規格錯誤（${ctx.spec.name}）：Blade emitter 不支援的運算式 ${JSON.stringify(e)}`);
}

/** HTML 文字：跳脫 HTML 特殊字元，並避免被 Blade 當成 echo / 指令 */
const escapeText = (v: string) =>
  v
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\{\{/g, "&#123;&#123;")
    .replace(/@/g, "&#64;");
const escapeAttr = (v: string) => escapeText(v).replace(/"/g, "&quot;");

/** class 陣列（$attributes->class([...]) / @class([...]) 的內容） */
function classArray(items: ClassItem[], ctx: Ctx): string[] {
  const out: string[] = [];
  items.forEach((i) => {
    switch (i.k) {
      case "static":
        out.push(phpString(i.cls));
        break;
      case "toggle":
        out.push(`${php(i.cls, ctx)} => ${php(i.when, ctx)}`);
        break;
      case "dyn": {
        // cond(test, cls, null) → 'cls' => test；其他動態值空字串 / null 時不影響結果
        const e = i.expr;
        if (e.k === "cond" && e.else.k === "lit" && e.else.v === null)
          out.push(`${php(e.then, ctx)} => ${php(e.test, ctx)}`);
        else out.push(php(e, ctx));
        break;
      }
      case "user":
        break;
    }
  });
  return out;
}

/** 一般屬性（非 class、非 Rest 合併） */
function plainAttr(a: Attr, ctx: Ctx): string {
  const v = a.value;
  switch (v.k) {
    case "static":
      return `${a.name}="${escapeAttr(v.v)}"`;
    case "bool":
      return a.name;
    case "style":
    case "expr": {
      const e = v.expr;
      const type = inferType(e, ctx.spec.props);
      const boolAttr = isBooleanAttr(a.name);
      if (type === "boolean") {
        // HTML 布林屬性：真時只輸出名稱；其他屬性（aria-*、data-*）輸出 "true" / "false"
        return boolAttr
          ? `@if(${php(e, ctx)}) ${a.name} @endif`
          : `${a.name}="{{ ${php(e, ctx)} ? 'true' : 'false' }}"`;
      }
      if (type !== "nullable")
        return boolAttr ? `@if(${php(e, ctx)}) ${a.name} @endif` : `${a.name}="{{ ${php(e, ctx)} }}"`;
      if (e.k === "cond" && e.else.k === "lit" && e.else.v === null) {
        const thenType = inferType(e.then, ctx.spec.props);
        if (thenType === "boolean")
          return boolAttr
            ? `@if(${php(e.test, ctx)} && ${php(e.then, ctx)}) ${a.name} @endif`
            : `@if(${php(e.test, ctx)}) ${a.name}="{{ ${php(e.then, ctx)} ? 'true' : 'false' }}" @endif`;
        if (boolAttr) return `@if(${php(e.test, ctx)} && ${php(e.then, ctx)}) ${a.name} @endif`;
        return `@if(${php(e.test, ctx)}) ${a.name}="{{ ${php(e.then, ctx)} }}" @endif`;
      }
      const x = php(e, ctx);
      if (boolAttr) return `@if(${x}) ${a.name} @endif`;
      return `@if(!is_null(${x})) ${a.name}="{{ ${x} === true ? 'true' : (${x} === false ? 'false' : ${x}) }}" @endif`;
    }
    case "class": {
      if (v.items.length === 1 && v.items[0].k === "dyn")
        return plainAttr({ name: "class", value: { k: "expr", expr: v.items[0].expr } }, ctx);
      const arr = classArray(v.items, ctx);
      if (v.items.every((i) => i.k === "static"))
        return `class="${v.items.map((i) => (i as { cls: string }).cls).join(" ")}"`;
      if (v.items.some((i) => i.k === "static")) return `@class([${arr.join(", ")}])`;
      // 只有條件項目：全部不成立時比照 Astro 不輸出 class 屬性（@class 會輸出空的 class=""）
      return `@if(($__cls = \\Illuminate\\Support\\Arr::toCssClasses([${arr.join(", ")}])) !== '') class="{{ $__cls }}" @endif`;
    }
  }
}

function element(n: ElementNode, ctx: Ctx, indent: string): string {
  const tag = typeof n.tag === "string" ? n.tag : `{{ ${php(n.tag, ctx)} }}`;
  const parts: string[] = [];
  const classAttr = n.attrs.find((a) => a.value.k === "class");
  const hasUser = !!classAttr && classAttr.value.k === "class" && classAttr.value.items.some((i) => i.k === "user");
  const styleAttr = n.attrs.find((a) => a.value.k === "style");
  const overridable = n.attrs.filter((a) => a.overridable);

  n.attrs.forEach((a, index) => {
    if (n.rest && index === (n.restAt ?? n.attrs.length)) parts.push("__REST__");
    if (a.overridable) return;
    if (a === classAttr && (hasUser || n.rest)) {
      if (n.rest) return; // 併入 $attributes->class()
      // 使用者 class 落在這裡、其餘屬性在另一個元素
      const arr = classArray((a.value as { items: ClassItem[] }).items, ctx);
      parts.push(`{{ $attributes->only('class')->class([${arr.join(", ")}]) }}`);
      return;
    }
    if (a === styleAttr && n.rest) return; // 併入 merge(['style' => …])
    parts.push(plainAttr(a, ctx));
  });
  if (n.rest && !parts.includes("__REST__")) parts.push("__REST__");

  if (n.rest) {
    let bag = "$attributes";
    if (!ctx.restHasUserClass && ctx.userClass) bag += "->except('class')";
    if (classAttr && hasUser)
      bag += `->class([${classArray((classAttr.value as { items: ClassItem[] }).items, ctx).join(", ")}])`;
    else if (classAttr && !ctx.userClass)
      bag += `->class([${classArray((classAttr.value as { items: ClassItem[] }).items, ctx).join(", ")}])`;
    else if (classAttr) parts.splice(parts.indexOf("__REST__"), 0, plainAttr(classAttr, ctx));
    const merge: string[] = [];
    if (styleAttr) merge.push(`'style' => ${php((styleAttr.value as { expr: Expr }).expr, ctx)}`);
    overridable.forEach((a) => {
      const v = a.value;
      const value = v.k === "static" ? phpString(v.v) : v.k === "expr" ? php(v.expr, ctx) : "true";
      merge.push(`${phpString(a.name)} => ${value}`);
    });
    if (merge.length) bag += `->merge([${merge.join(", ")}])`;
    parts[parts.indexOf("__REST__")] = `{{ ${bag} }}`;
  }

  const open = `<${tag}${parts.length ? " " + parts.join(" ") : ""}`;
  if (typeof n.tag === "string" && VOID_ELEMENTS.has(n.tag)) return `${indent}${open} />`;
  if (n.children.length === 0) {
    if (typeof n.tag === "string" && SVG_SELF_CLOSING.has(n.tag)) return `${indent}${open} />`;
    return `${indent}${open}></${tag}>`;
  }
  const preserve = ctx.preserve || (typeof n.tag === "string" && PRESERVE_WHITESPACE.has(n.tag));
  return `${indent}${open}>${children(n.children, { ...ctx, preserve }, indent)}</${tag}>`;
}

function children(nodes: Node[], ctx: Ctx, indent: string): string {
  const inline = ctx.preserve || nodes.some((c) => c.k === "text" || c.k === "out");
  if (inline) return nodes.map((c) => node(c, ctx, "")).join("");
  const inner = indent + "    ";
  return "\n" + nodes.map((c) => node(c, ctx, inner)).join("\n") + "\n" + indent;
}

function block(nodes: Node[], ctx: Ctx, indent: string): string {
  return nodes.map((c) => node(c, ctx, indent + "    ")).join("\n");
}

function node(n: Node, ctx: Ctx, indent: string): string {
  switch (n.k) {
    case "el":
      return element(n, ctx, indent);
    case "text":
      return indent + escapeText(n.v);
    case "out":
      return `${indent}{{ ${php(n.expr, ctx)} }}`;
    case "slot": {
      const variable = n.name ? "$" + camel(n.name) : "$slot";
      if (n.fallback.length === 0) return n.name ? `${indent}{{ ${variable} ?? '' }}` : `${indent}{{ $slot }}`;
      const test = n.name ? `isset(${variable})` : "$slot->isNotEmpty()";
      return `${indent}@if(${test})\n${indent}    {{ ${variable} }}\n${indent}@else\n${block(n.fallback, ctx, indent)}\n${indent}@endif`;
    }
    case "if": {
      const out = [`${indent}@if(${php(n.test, ctx)})`, block(n.then, ctx, indent)];
      if (n.else.length) out.push(`${indent}@else`, block(n.else, ctx, indent));
      out.push(`${indent}@endif`);
      return out.filter((l) => l !== "").join("\n");
    }
    case "each": {
      if (n.range) {
        return `${indent}@for($${n.as} = ${n.range.from}; $${n.as} <= ${php(n.items, ctx)}; $${n.as}++)\n${block(n.body, ctx, indent)}\n${indent}@endfor`;
      }
      const head = n.index ? `$${n.index} => $${n.as}` : `$${n.as}`;
      return `${indent}@foreach((${php(n.items, ctx)} ?? []) as ${head})\n${block(n.body, ctx, indent)}\n${indent}@endforeach`;
    }
    case "comp": {
      const props = Object.keys(n.props).map((k) => `:${kebab(k)}="${php(n.props[k], ctx).replace(/"/g, "&quot;")}"`);
      const open = `<x-cu.${n.spec.blade}${props.length ? " " + props.join(" ") : ""}`;
      if (n.children.length === 0) return `${indent}${open} />`;
      return `${indent}${open}>${children(n.children, ctx, indent)}</x-cu.${n.spec.blade}>`;
    }
  }
}

export function emitBlade(spec: ComponentSpec): string {
  const info = analyze(spec);
  const ctx: Ctx = { spec, userClass: info.userClass, restHasUserClass: info.restHasUserClass };
  const lines = [
    `{{-- ${GENERATED_HEADER.replace("src/components/spec", `src/components/spec (${spec.name}.astro)`)} --}}`,
  ];
  if (spec.props.length) {
    lines.push("@props([");
    spec.props.forEach((p) => lines.push(`    ${phpString(camel(p.name))} => ${phpLiteral(p.default)},`));
    lines.push("])");
    // 傳入 null 時比照 Astro 的 undefined 使用預設值（例如外層元件轉傳未設定的 prop）
    const defaults = spec.props.filter((p) => p.default !== undefined && p.default !== null);
    if (defaults.length) {
      lines.push("", "@php");
      defaults.forEach((p) => lines.push("    $" + camel(p.name) + " ??= " + phpLiteral(p.default) + ";"));
      lines.push("@endphp");
    }
  }
  lines.push("");
  spec.root.forEach((n) => lines.push(node(n, ctx, "")));
  return lines.join("\n") + "\n";
}

/** Blade 元件的相對檔案路徑（cu/ 之下）：card.header → card/header.blade.php；有子元件的根元件 → card/index.blade.php */
export function bladePath(spec: ComponentSpec, all: ComponentSpec[]): string {
  const segments = spec.blade.split(".");
  const isParent = all.some((s) => s !== spec && s.blade.startsWith(spec.blade + "."));
  return isParent ? segments.join("/") + "/index.blade.php" : segments.join("/") + ".blade.php";
}
