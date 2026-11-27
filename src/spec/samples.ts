/**
 * 由 props schema 產生渲染取樣（等價比對與 Blade render smoke test 共用）。
 *
 * - defaults：不帶任何 prop
 * - 逐值：enum 的每個值、boolean 的 true / false 各單獨一次（同一 prop 不同值輸出相同即表示分支遺失）
 * - all-props：所有 prop 同時給非預設值（enum → 第一個非預設成員、boolean → 預設的反面、number → 3、
 *   string[] → 兩個元素、string → "x"）
 *
 * 每個取樣都帶使用者屬性 class / id / style，驗證屬性透傳與合併。
 */
import type { ComponentSpec, Literal, PropSpec } from "./ir";

export interface Sample {
  label: string;
  props: Record<string, Literal | Literal[]>;
}

export const USER_ATTRS = { class: "smoke-extra", id: "smoke-id", style: "--smoke-style: 1" };

function nonDefault(p: PropSpec): Literal | Literal[] {
  switch (p.type) {
    case "boolean":
      return !(p.default ?? false);
    case "number":
      return p.default === 3 ? 4 : 3;
    case "string[]":
      return ["a", "b"];
    case "enum": {
      const v = (p.values || []).find((x) => x !== p.default);
      return v === undefined ? (p.values || [null])[0] : v;
    }
    default:
      return p.default === "x" ? "y" : "x";
  }
}

export function samplesFor(spec: ComponentSpec): Sample[] {
  const out: Sample[] = [{ label: "defaults", props: {} }];
  spec.props.forEach((p) => {
    if (p.type === "enum")
      (p.values || []).forEach((v) => out.push({ label: `${p.name}=${v}`, props: { [p.name]: v } }));
    else if (p.type === "boolean")
      [true, false].forEach((v) => out.push({ label: `${p.name}=${v}`, props: { [p.name]: v } }));
    else out.push({ label: `${p.name}=${JSON.stringify(nonDefault(p))}`, props: { [p.name]: nonDefault(p) } });
  });
  if (spec.props.length > 1) {
    const all: Record<string, Literal | Literal[]> = {};
    spec.props.forEach((p) => (all[p.name] = nonDefault(p)));
    out.push({ label: "all-props", props: all });
  }
  return out;
}
