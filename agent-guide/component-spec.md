# 元件規格（Astro / Blade 的單一來源）

元件的 HTML 模板與 props 只寫一次：`src/components/spec/*.spec.tsx`。建置時執行規格得到中介表示（IR，`src/spec/ir.ts`），再由各 emitter 產生：

| 目標 | emitter | 產物 | 指令 |
|------|---------|------|------|
| Astro（文檔站使用，未出貨） | `src/spec/emit-astro.ts` | `src/components/ui/<Name>.astro`（提交進版控） | `npm run spec:build`、CI `npm run spec:check` |
| Laravel Blade | `src/spec/emit-blade.ts` | `dist/laravel/components/cu/**` + AI 文件 | `npm run build:blade` |

**不要直接改 `src/components/ui/*.astro` 或 Blade 產物**；改規格後重新產生。

## 寫法

```tsx
import { Rest, Slot, UserClass, cx, defineComponent, h, match, prop, t, when } from "@/spec/runtime";

export const Button = defineComponent({
  name: "Button",          // Astro 元件名稱
  blade: "button",         // <x-cu.button>；子元件用 "card.header"
  props: {
    variant: prop.enum(["default", "outline"], "default"),
    href: prop.string(undefined, "有值時輸出 <a>"),   // 第二個參數為說明（輸出到 interface Props 的 JSDoc）
  },
  render: (p) => {
    const classes = cx("cu-button", t`cu-button-${p.variant}`, UserClass);
    return when(p.href, <a href={p.href} class={classes} {...Rest}><Slot /></a>, <button class={classes} {...Rest}><Slot /></button>);
  },
});
```

- `render(p)` 的 `p.*` 是**符號**不是值：只能用 `src/spec/runtime.ts` 的 helper 組合運算式（`cond`、`eq` / `neq` / `lt` …、`and` / `or` / `not` / `nullish`、`t` 樣板字串、`match`、`round` / `floor` / `min` / `max` / `clamp`、`lower`、`replace`、`str`、`length`），每個 emitter 都能確定地翻譯成 JS 或 PHP；不支援的組合在建置時直接失敗
- props：`prop.string / number / boolean / enum(values, default) / strings(default)`，`required(prop.x())` 為必填（Astro 型別不加 `?`），`typed(prop.enum([...]), "FeedbackVariant")` 搭配 `typeImports` 引用 `src/types.ts` 的別名；原生元素屬性型別用 `htmlAttributes: { element: "input", omit: ["size"] }`
- class：`cx("固定 class", 符號（空值不輸出）, toggle("cls", 條件), UserClass)`；`UserClass` 標出使用者 `class` 合併的位置，`{...Rest}` 標出其餘屬性（Astro `{...rest}` / Blade `$attributes`）的位置與屬性順序。兩者在不同元素時（例如 Select 的 wrapper 與 `<select>`）Blade 會輸出 `$attributes->only('class')` / `->except('class')`
- 條件與迴圈：`when(test, A, B?)`、`each(p.items, (item, i) => …)`、`range(1, p.max, (n) => …)`；`<Slot />` / `<Slot name="nav">fallback</Slot>`（具名 slot 列在 `slots`）；`<Dynamic tag={…}>` 動態標籤；直接以 JSX 引用另一個規格（`<Calendar min={p.min} />`）
- `aria-label={overridable("Rating")}`：使用者傳入同名屬性時以使用者為準（Astro 先從 props 取出，Blade 用 `->merge()`），只能放在有 `{...Rest}` 的元素
- 只有 class + slot（可帶靜態屬性）的子元件用 `simple(name, blade, cls, tag?, attrs?, restFirst?)`（`src/components/spec/simple.ts`）
- 新規格檔要加進 `src/components/spec/index.ts`；型別檢查 `npm run type-check:spec`（`tsconfig.spec.json`，classic JSX、factory `h`）

## 兩個目標的語意對齊規則（emitter 已處理，寫規格時要知道）

- 屬性比照 Astro 5 的 `addAttribute`：null / undefined 省略；HTML 布林屬性（`disabled`、`hidden`、`checked`… 清單見 `emit-shared.ts`）為真時只輸出名稱；**其他屬性（含 `aria-*`、`data-*`）的布林值輸出 `"true"` / `"false"`**；空字串只輸出名稱。不在清單內、但語意是布林的屬性（例如 `<input multiple>`）以 `cond(p.multiple, "")` 表示「有」
- 只有條件項目的 class 全部不成立時不輸出 `class`（Blade 以 `Arr::toCssClasses` 判斷）；單一動態 class 等同一般屬性
- 有自身 `style` 又接收 `{...Rest}` 的元素：Astro 合併使用者的 style（`[own, userStyle].filter(Boolean).join("; ")`），Blade 以 `$attributes->merge(['style' => …])`
- JS 的 `||` / `&&` 回傳運算元的值，PHP 改輸出 `?:` / 三元；數值比較 `===` 在 PHP 輸出 `==`（`round()` / `floor()` 回傳 float）
- Blade 對有預設值的 prop 補 `$x ??= default`：外層元件轉傳 null 時與 Astro 的 undefined 一樣使用預設值
- `<pre>` / `<textarea>` 內不加縮排空白；`<textarea>` 的 `<Slot />` 在 Astro 以 `set:html={await Astro.slots.render("default")}` 輸出（RCDATA 內的 `<slot />` 會被當成文字）
- JS 保留字（`readonly` 等）當 prop 名時，Astro 端的變數加 `Prop` 字尾

## 驗證

- `npm run spec:check` — `src/components/ui/` 與規格產生的結果逐字一致
- `npm run test:spec`（`scripts/spec/parity.mjs`）— 依 props schema 取樣（`src/spec/samples.ts`：預設、每個 enum 值、boolean 兩態、全部非預設值，皆帶使用者 `class` / `id` / `style`），以 Vite + Astro Container API 渲染 Astro、以 `tests/blade-render/render-cases.php`（illuminate/view）渲染 Blade，parse5 正規化後必須相同；同一 prop 不同值的輸出相同也會失敗（分支遺失）；Astro 輸出中的 `<button>` / `<a href>` 要有無障礙名稱（`aria-label`、`aria-labelledby`、`title`，或 `aria-hidden` 以外的文字），純圖示按鈕請給 `aria-label`，要讓使用者翻譯時開一個帶預設值的 string prop（例如 SearchInput 的 `clearLabel`）；已知缺口列在 `parity.mjs` 的 `KNOWN_UNNAMED`，修好後移除。`--only A,B` 只比對指定元件，`--ref-git <rev>` 另與 git 版本中的 `.astro` 比對（重構規格時確認輸出不變）
- `npm run test:blade` — 元件引用、未宣告變數、`php -l`、illuminate/view render smoke（含早期註冊方式的編譯）
