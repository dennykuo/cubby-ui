# Cubby UI 強化計畫（PLAN-4）

> 盤點日期：2026-11-27｜基準版本：v0.4.0（`2f9572f`）
>
> 用途：逐步修正的主清單。每完成一項，更新「進度總表」的狀態，並在該項目最後的「紀錄」寫下 commit / 版本。
>
> 狀態（2026-11-27）：#1–#13 全部完成，尚未提交；1.0 只剩移除過渡期的舊事件名稱（見 #13）。

## 結論

不需要整個打掉重練。CSS 類別層、無障礙（APG 鍵盤模式、forced colors）、E2E 與 Blade 守門、Changesets 發版流程都是資產，品質已經比多數同類套件深。

問題集中在三個結構面：

1. **JS 核心集中式耦合**：新增元件要改多處清單，document 級 handler 直接知道各元件的內部結構（#2）
2. **浮層定位**：面板全部 `absolute`，會被 `overflow` 容器裁切、靠近視窗邊緣不會翻轉（#1）
3. **多份手寫來源靠守門維持一致**：Astro 元件以 regex 反向解析成 Blade、`components.json` / `llms.txt` 手寫（#3、#4）

Astro → Blade 轉換器採**大改**：改為中立的元件規格（IR），由它產生 Astro、Blade 與各種中繼資料，為之後新增輸出目標保留彈性（#3），並順勢成為元件中繼資料的單一來源（#4）。

## 進度總表

| # | 項目 | 類別 | 優先 | 依賴 | 狀態 |
|---|------|------|------|------|------|
| 1 | 浮層改用 Popover API + 定位 | 重寫 | 高 | #2、#9 | 完成 |
| 2 | JS 核心改為元件自我註冊 | 重寫 | 高 | #9 | 完成 |
| 3 | 中立元件規格取代 Astro → Blade 轉換器（大改） | 重寫 | 高 | 建議 #12 先定案 | 完成 |
| 4 | 元件中繼資料單一來源 | 單一來源 | 中 | #3、#2 | 完成 |
| 5 | CLAUDE.md 瘦身 | 單一來源 | 中 | — | 完成 |
| 6 | TODO.md 更新 | 單一來源 | 低 | — | 完成 |
| 7 | Dropdown / Menubar 鍵盤與螢幕閱讀器（含 Menubar Esc bug） | 缺口 | 高 | — | 完成 |
| 8 | 事件命名統一 | 缺口 | 中 | — | 完成 |
| 9 | 宣告瀏覽器支援基準、放寬 JS 語法 | 缺口 | 高 | — | 完成 |
| 10 | 移除 `TOP_CLASS` | 缺口 | 中 | 併入 #3 | 完成 |
| 11 | CSS 分包、Tailwind 入口、RTL | 缺口 | 低 | #12 | 完成 |
| 12 | 名稱、前綴、發布方式定案 | 發布 | 高 | — | 完成 |
| 13 | 定義公開 API 契約 | 發布 | 中 | #8、#12 | 完成 |
| 14 | 產品定位與擴張原則 | 發布 | — | — | 原則（已套用於 #3、#11） |

## 建議執行順序

```
階段 A  快速修正（範圍小、可各自獨立）   #6 → #5 → #7 → #8 → #9
階段 B  定案                              #12 → #13 草案
階段 C  JS 重構                           #2 → #1
階段 D  元件規格                          #3（含 #10）→ #4
階段 E  發布準備                          #11 → #13 定稿 → 1.0
```

- 階段 C 與階段 D 互不相依（一邊是 `src/scripts/`，一邊是元件模板與產生器），可在不同分支平行進行
- #7 的 Menubar Esc bug 可以先單獨出 patch
- #12 若決定改前綴，要在 #3 階段 2（批次遷移）之前定案，避免改兩次

## 保留的資產

以下維持現狀，重構時以它們作為守門：

- CSS 類別層與 `@layer components` 結構
- APG 鍵盤模式（Tabs、Combobox、Multi Select、Rating、Calendar、Context Menu、Command Palette、Color Picker、Image Compare）
- forced colors 樣式與 `forced-colors.spec.ts`
- E2E：對出貨產物執行、範例照抄檢查（`examples.spec.ts`）、文檔 smoke、`lifecycle.spec.ts`
- Blade：`php -l`、render smoke test（`tests/blade-render/render.php`）
- Changesets、CI、GitHub Pages 部署

---

## 一、重寫

### #1 浮層改用 Popover API + 定位

**現況**

- Dropdown、Popover、Combobox / Multi Select（`listbox.css`）、Date Picker、Menubar、Hover Card 的面板全部是 `absolute` + `mt-1` / `mt-2`（例如 [dropdown.css](../src/styles/components/dropdown.css) 的 `.cu-dropdown-content`）
- JS 沒有任何 `getBoundingClientRect()` / 視窗邊界計算
- 點外部與 Esc 關閉由 [document-listeners.js](../src/scripts/core/document-listeners.js) 逐一處理各元件

**問題**

- `cu-table` 是 `overflow-x-auto`（[table.css](../src/styles/components/table.css) 第 4 行）：Dashboard 最常見的「表格列操作選單」會被裁掉
- 可捲動 Dialog（`cu-dialog-scroll`）、Scroll Area 內的 Combobox / Date Picker 同樣會被裁掉
- 靠近視窗底部或右側時面板直接超出畫面，不會翻轉

**建議做法**

1. 面板改用原生 Popover API（`popover="auto"` + `showPopover()` / `hidePopover()`）：面板進入 top layer，不會被祖先的 `overflow` 裁切，並內建點外部關閉（light dismiss）與 Esc 關閉
2. 定位：新增共用的 `core/position.js`，依 trigger 的 `getBoundingClientRect()` 放置面板；空間不足時翻轉到上方 / 左側，超出視窗時位移貼齊；捲動與視窗縮放時更新。CSS anchor positioning 的支援度達到 #9 的基準後，改為 CSS 優先、JS 後備（各瀏覽器支援時程以實作當時的 caniuse 為準）
3. 刪除 `document-listeners.js` 中被 light dismiss / Esc 取代的關閉邏輯，只保留各元件需要的收尾（Combobox 關閉時清空查詢、焦點歸還等）
4. `aria-expanded` 改由 popover 的 `toggle` 事件同步，涵蓋所有關閉途徑
5. Combobox / Multi Select 面板目前以 `w-full` 跟隨容器寬度；進入 top layer 後改由定位程式設定為 trigger 寬度
6. Hover Card 目前是純 CSS hover：評估改為 JS 控制（hover 與 focus 都能開啟），或維持 CSS 但補上定位

**注意**

- popover 與 modal `<dialog>` 同在 top layer，後開啟者在上，Dialog 內開啟的浮層會正確顯示在 Dialog 之上
- light dismiss 與「點 trigger 切換」的互動要測：點 trigger 時會先觸發 light dismiss 再觸發 click，要避免關閉後又立刻開啟
- 屬於行為變更（標記位置不變，但面板改在 top layer 顯示），需要 changeset，並提醒自訂過 `.cu-*-content` 定位的專案

**完成條件**

- 新增 E2E fixture：Dropdown 放在 `cu-table` 內、Combobox 放在可捲動 Dialog 內、Dropdown 貼近視窗底部；斷言面板完整可見（面板四角以 `elementFromPoint` 命中面板本身），貼近底部時翻轉到上方
- 既有 dropdown / combobox / multi-select / date-picker / overlays / examples spec 全部通過
- forced colors fixture 不需變動，或已同步更新

**紀錄**：2026-11-27 完成（未提交，分支 `claude/kit-enhancement-suggestions-2eab34`；changeset `floating-top-layer`、`hover-card-js`）

- 新增 `core/floating.js`：`createFloating()` 把面板設成 `popover="manual"` 放進 top layer，以 `position: fixed` 依 trigger 定位，空間不足翻轉、超出視窗位移，開啟期間捲動 / 縮放時更新；Combobox / Multi Select 以 `matchWidth` 對齊 trigger 寬度（border-box）。`data-cu-placement` 指定偏好位置，實際一側寫在 `data-cu-side`
- **決定：用 `manual` 而非 `auto`**。`auto` 的 light dismiss 會在點 trigger 時先關閉再被 click 重新開啟，且開啟一個 auto popover 會關掉其他非祖先的 auto popover（Menubar 切換選單、Dialog 內的浮層會互相干擾）；點外部 / Esc 關閉改由元件以 `ctx.on()` 登記的 document 級監聽處理，同時同步 `aria-expanded` 與 `open` / `close` 事件
- 不支援 Popover API 的瀏覽器（基準內只有 Firefox 121–124）以特性偵測略過 `popover`，面板仍以 `position: fixed` 定位（不受祖先 `overflow` 裁切，只有祖先帶 `transform` 時會偏移）
- CSS anchor positioning 不在 Baseline 2024 內，未採用；等基準提高後再改為 CSS 優先
- Hover Card 新增 JS 模式（`data-cu-hover-card`：hover 與 focus 都會開啟、延遲 `data-cu-hover-card-delay`、Escape 關閉、套用定位），純 CSS 模式保留並補上 `:focus-within`
- 測試：`floating.spec.ts`（表格內 Dropdown、可捲動 Dialog 內 Combobox、貼近視窗底部翻轉、貼右緣位移、捲動跟隨、Hover Card；以四邊中點 `elementFromPoint` 命中面板判定完整可見——圓角讓四角命中不到）；既有 dropdown / combobox / multi-select / date-picker / overlays / examples spec 通過，forced colors fixture 不需變動
- 2026-11-29 補：原本只在捲動 / 縮放視窗時重新定位，trigger 長高時面板停在原位——CI（Linux 字型較寬）上 Multi Select 第三個標籤換行，面板蓋住新的一行，移除按鈕點不到（macOS 沒換行所以本機沒抓到）。開啟期間改以 `ResizeObserver` 觀察 anchor 與面板（border-box），callback 排到下一個 frame 再定位，避免 `matchWidth` 改寬度觸發 ResizeObserver loop 錯誤；`floating.spec.ts` 與 `multi-select.spec.ts` 補上 trigger 長高、翻到上方的面板變矮、標籤換行三支測試

### #2 JS 核心改為元件自我註冊

**現況**

- 新增一個互動元件要改 [index.js](../src/scripts/index.js) 的四處（import、`init()`、`destroy()`、`refresh()`）與 [registry.js](../src/scripts/core/registry.js) 的追蹤清單；需要點外部 / Esc 關閉時還要改 [document-listeners.js](../src/scripts/core/document-listeners.js)
- `document-listeners.js` 直接寫死 dropdowns、comboboxes、multiSelects、popovers、menubars… 的內部結構；`destroy()` / `refresh()` 是手動維護的逐元件清單，漏一個就會殘留監聽器或計時器
- 公開 API 只有 `init` / `destroy` / `refresh` / `toast`，無法以程式開關單一元件；Dropdown / Popover / Menubar 等浮層沒有開關事件（Dialog / Drawer 只有原生 `<dialog>` 的 `close`）
- Laravel 指南要求 Livewire / AJAX 更新後手動呼叫 `CubbyUI.refresh()`（[stubs/laravel/README.md](../stubs/laravel/README.md)「動態內容」）
- JS 只有單一 bundle：`cubby-ui.min.js` 81 KB（gzip 19 KB），無法按需引入

**建議做法**

1. 每個元件模組匯出一個定義，由核心以泛用迴圈處理：

   ```js
   export default defineComponent({
     name: "dropdown",
     selector: "[data-cu-dropdown]",
     dataAttrs: ["data-cu-dropdown", "data-cu-dropdown-trigger", "data-cu-dropdown-content"],
     events: ["open", "close"],
     setup(el, ctx) {
       // 綁定元素自身的事件，回傳實例：公開方法 + 清理函式
       return { open, close, toggle, destroy };
     },
     onOutsideClick(instance, event) {}, // 選用
     onEscape(instance, event) {}, // 選用
   });
   ```

2. 核心提供 `register(def)`、`init(root?)`、`destroy(root?)`、`refresh()`、`get(el)`；追蹤清單由核心依定義自動建立，`destroy()` / `refresh()` 不再手寫清單
3. **按需引入**：`cubby-ui/js` 維持全量 + 自動初始化；另出 ESM 入口（例如 `cubby-ui/js/core` 與 `cubby-ui/js/components/dropdown`），使用者自行 `register()`；`package.json` 的 `exports` 與 `sideEffects` 同步調整
4. **自動初始化**：選用的 MutationObserver 模式（例如 `CubbyUI.observe()`），監看新增 / 移除的節點，自動 setup / teardown，涵蓋 Livewire、HTMX、Turbo；Laravel 指南補上 Livewire `wire:navigate` 與 DOM morph 的注意事項
5. **實例 API 與事件**：`CubbyUI.get(el).open()` 等；所有浮層派發一致的 `cu:<元件>:open` / `cu:<元件>:close`（命名依 #8）
6. 型別：`cubby-ui.d.ts` 補上 `register` / `get` / 各元件實例介面；`DATA_ATTRS` 改由各定義的 `dataAttrs` 產生（見 #4）

**注意**

- 保留 `init()` / `destroy()` / `refresh()` 的現有語意，既有使用者程式不需修改
- `_cuInit` / `track()` / `restore()` 的「destroy 後再 init 重新登記」機制要一併搬進核心，`lifecycle.spec.ts` 是守門
- 依 #9 的決定使用現代語法；#9 尚未定案時先維持現行寫法，避免結構重構與語法改寫混在同一個 diff

**完成條件**

- 新增一個互動元件只需新增模組，並在全量入口加一行 import
- `index.js` 不再有逐元件的 destroy / refresh 清單；`document-listeners.js` 不再引用任何元件的內部結構
- 新增 E2E：MutationObserver 模式下動態插入 / 移除元件會自動初始化與清理；按需引入的 ESM 入口可單獨運作
- `lifecycle.spec.ts`、`jsdoc-examples.spec.ts` 與所有元件 spec 通過；全量 bundle 大小變化有記錄

**紀錄**：2026-11-27 完成（未提交；changeset `component-core`、`escape-lost-focus`）

- 新增 `core/component.js`：`defineComponent({ name, selector, events, legacyEvents, listeners, onInit, setup(el, ctx) })`、`register()`、`init(root?)` / `destroy()` / `refresh()` / `observe()` / `unobserve()` / `get(el, name?)`。刪除 `registry.js` 與 `document-listeners.js`；`index.js` 只剩 `register(...components)` 與自動初始化
- 與建議不同處：document 級處理不採 `onOutsideClick` / `onEscape` 專用 hook，改為通用的 `ctx.on(type, handler)`（只在實例被追蹤時派發、沒有元件用到的事件類型不註冊）與不屬於實例的 `listeners`；`destroy(root?)` 未提供 root 參數（`refresh()` / `observe()` 已會停止追蹤被移除的元素）。實例可提供 `suspend` / `resume` / `update`，取代 `_cuInit` / `track()` / `restore()`
- 按需引入：`cubby-ui/esm`（全量 + 自動初始化）、`cubby-ui/esm/core`、`cubby-ui/esm/components/<name>`（esbuild splitting，核心狀態只有一份），型別 `dist/esm/core.d.ts` / `component.d.ts`；`sideEffects` 同步調整
- `observe()` / `data-cu-observe`：MutationObserver 自動初始化新增元素、停止追蹤移除的元素；Laravel 指南改為建議 `data-cu-observe`（涵蓋 Livewire / HTMX / Turbo）
- 實例 API：`CubbyUI.get(el)` 回傳 `open` / `close` / `toggle` / `isOpen`（浮層）、Tabs `select()`；所有浮層派發 `cu:<元件>:open` / `close`
- 全量 bundle：`cubby-ui.min.js` 81 KB（gzip 19 KB）→ 93.6 KB（gzip 23.9 KB），增加的部分主要是浮層定位、APG 選單、Hover Card JS 模式與實例 API；只需要部分元件的使用者改用 ESM 按需引入
- 測試：`core.spec.ts`（實例 API、事件、`register()`、`observe()` 動態插入 / 移除、ESM 按需引入單獨運作）、`lifecycle.spec.ts`（改為驗證延遲註冊的 document 監聽）、`jsdoc-examples.spec.ts` 與所有元件 spec 通過

### #3 中立元件規格取代 Astro → Blade 轉換器（大改）

**現況**

- [generate-blade-components.cjs](../scripts/generate-blade-components.cjs) 以 regex 解析 255 個 `src/components/ui/*.astro`；連同 [parser.cjs](../scripts/blade/parser.cjs)、[transformers.cjs](../scripts/blade/transformers.cjs)、[class-resolver.cjs](../scripts/blade/class-resolver.cjs)、[js-expr.cjs](../scripts/blade/js-expr.cjs) 約 2,500 行
- 轉不過的元件改用 8 個手寫 override（calendar、code-block、color-picker、header-mobile-nav、heading、pin-input、rating、resizable-panel），Astro 與 Blade 兩份要人工同步
- [test-blade-syntax.cjs](../scripts/blade/test-blade-syntax.cjs) 708 行，大半是「已知壞 pattern」黑名單：每發現一種轉換錯誤就多一條規則
- regex 對排版敏感，`src/components/ui/` 因此不能跑 Prettier
- 複合元件的歸屬靠 `COMPOSITES` 名稱清單比對字首
- render smoke test 的取樣值要從 Astro `interface Props` 再解析一次（型別別名還要另外解析 `src/types.ts`）
- Astro 與 Blade 的輸出是否一致沒有自動比對
- Astro 元件沒有出貨（`package.json` 的 `files` 只有 `dist`），實際上是 Blade 的中間格式，加上 64 個文檔頁引用

**目標**

元件只寫一次（中立規格），由產生器輸出各目標；任何目標都不再「從另一個目標反向解析」：

```
元件規格（*.spec.tsx）
    │  建置時執行，產生中介表示（IR）
    ▼
   IR ──┬─▶ Astro emitter     → src/components/ui/*.astro（文檔站；可選擇出貨）
        ├─▶ Blade emitter     → dist/laravel/components/cu/**
        ├─▶ Metadata emitter  → components.json、Blade manifest / README、llms.txt 屬性段落、文檔 props 表（#4）
        └─▶ 未來目標            → Alpine / React / Vue / Svelte …（各自一個 emitter）
```

**撰寫格式（建議：TSX + 自訂 JSX factory）**

規格檔用 TSX 撰寫，但 JSX 不在執行期渲染，而是透過自訂的 `jsxImportSource` 在建置時建出 IR。`render()` 拿到的 props 是「符號」而不是值，運算只能用白名單 helper 組成，因此每個 emitter 都能確定地翻譯成 JS 或 PHP：

```tsx
import { defineComponent, prop, cx, when, match, t, Slot, Rest } from "@/spec";

export default defineComponent({
  name: "Button",
  blade: "button",
  props: {
    variant: prop.enum(
      ["default", "destructive", "outline", "secondary", "ghost", "link", "success", "warning", "info"],
      "default",
    ),
    size: prop.enum(["default", "sm", "lg", "icon", "xs", "xl"], "default"),
    href: prop.string(),
  },
  render: (p) => {
    const classes = cx(
      "cu-button",
      t`cu-button-${p.variant}`,
      match(p.size, { default: "cu-button-md" }, (s) => t`cu-button-${s}`),
    );
    return when(
      p.href,
      <a href={p.href} class={classes} {...Rest}>
        <Slot />
      </a>,
      <button class={classes} {...Rest}>
        <Slot />
      </button>,
    );
  },
});
```

撰寫格式比較：

| 方案 | 優點 | 缺點 |
|------|------|------|
| **TSX + 自訂 JSX factory（建議）** | 接近 HTML；型別檢查；JSX 由 esbuild / tsc 處理，不需自寫 parser；編輯器支援完整 | 要設計符號 props 與 helper；作者需理解這不是執行期程式 |
| 純 TS builder（`el("button", {…}, [slot()])`） | 實作最簡單 | 模板難讀，255 個元件寫起來冗長 |
| 自訂模板格式（HTML + 指令，以 parse5 解析） | 最接近原生 HTML | 要自寫運算式文法與錯誤訊息，等於再造一個 parser |
| 現成多框架編譯器（例如 Mitosis） | 不用自建核心 | 要確認能否加 Blade / Astro 輸出，並受其 JSX 子集與更新節奏限制；於階段 0 評估 |

**IR 需涵蓋的能力**（以現有 255 個元件與 8 個 override 為準）

| 需求 | 現有例子 | IR 寫法 |
|------|----------|---------|
| 列舉 / boolean / string / number / 陣列 props 與預設值 | Button `variant`、Rating `value`、ColorPicker `swatches` | `prop.enum / bool / string / number / array` |
| class 組合、條件 class、合併使用者 class | 幾乎所有元件 | `cx()`、`when()`、`match()` |
| 使用者 class 與其餘屬性落在不同元素 | Select（class 在 wrapper、其餘屬性在 `<select>`） | `ClassTarget` / `Rest` 標記 |
| 多型標籤 | Button（有 `href` 時輸出 `<a>`） | `when()` 分支 |
| 動態標籤 | Heading（`h${level}`） | `<Dynamic tag={…}>` |
| 預設 slot / 具名 slot | Card、Dialog | `<Slot />`、`<Slot name="…" />` |
| 條件區塊 | Rating 的 JS 模式與 radio 模式 | `when()` |
| 迴圈 | PinInput、Calendar、ColorPicker | `each(array, fn)`、`range(n, fn)` |
| 元件引用 | DatePicker 內的 Calendar | 直接以 JSX 使用另一個規格 |
| 元件 style 與使用者 style 合併 | Marquee 的 `--cu-marquee-duration` | `style={{ … }}` |
| 計算值 | Rating 的四捨五入、`{value} stars` 名稱模板 | 白名單函式：`round`、`min`、`max`、`lower`、`format` |
| 靜態 SVG | Select 的箭頭圖示 | 一般 JSX 元素 |

每個 emitter 都必須實作全部 IR 節點；遇到不支援的節點在建置時直接失敗，不靜默略過（延續現行規範）。

**驗證策略**

1. **遷移等價測試（一次性）**：對每個遷移的元件，用同一組 props 取樣分別渲染「舊 Astro」與「產生的 Astro」（Astro Container API）、「舊 Blade」與「產生的 Blade」（沿用 `tests/blade-render/render.php`），正規化後必須完全相同。這保證遷移不改變任何輸出
2. **跨目標一致性測試（長期）**：同一組 props 下，Astro 與 Blade 的輸出正規化後 DOM 必須相同。這取代大部分黑名單規則，也補上目前沒有的 Astro ↔ Blade 比對；未來新增目標時加入同一個比對
3. 取樣值直接來自規格的 props schema（取代解析 `interface Props`），沿用現行規則：每個列舉值、boolean 兩態、全部非預設值、陣列給兩個元素
4. 保留 `php -l`、render smoke test、「同一 prop 不同值輸出必須不同」與使用者 `class` / `style` / `id` 生效的檢查

**遷移階段**

| 階段 | 內容 | 完成條件 |
|------|------|----------|
| 0 | ADR：評估現成方案、確定撰寫格式、IR 節點與運算式白名單 | `references/` 下有決策紀錄 |
| 1 | 建 IR、Astro emitter、Blade emitter；遷移代表性元件：Button、Heading、Select、Card 系列、Marquee、Calendar + DatePicker、Rating、PinInput、ColorPicker、CodeBlock、ResizablePanel、HeaderMobileNav | 涵蓋表中全部 IR 能力；8 個 override 全部改由規格產生並通過等價測試 |
| 2 | 提供 Simple 模式簡寫（base class + slot + rest，佔大多數元件）；批次遷移其餘元件。產生器優先用規格，尚無規格的元件暫時走舊轉換器 | 全部元件都有規格；等價測試全過 |
| 3 | 移除 regex 轉換器（`parser.cjs`、`transformers.cjs`、`class-resolver.cjs`、`js-expr.cjs`）、`overrides/` 與不再適用的黑名單規則；移除 `TOP_CLASS`（#10）；規格檔納入 Prettier | 舊轉換器刪除；`test:blade` 改為跨目標一致性 + `php -l` + render smoke |
| 4 | Metadata emitter | 見 #4 |
| 5（選用） | 新增輸出目標 | 依 #14 的原則個別評估 |

**待決策**

- 產生的 `.astro` 是否提交：建議遷移期間提交（PR diff 可直接看到輸出變化），穩定後再評估改為建置時產生並 gitignore（與 `src/pages/zh-tw/` 相同作法）
- 是否把 Astro 元件出貨給使用者（例如 `cubby-ui/astro/*`）：規格化後成本很低，階段 3 後再決定
- 規格檔位置：先放 `src/components/spec/`，#4 完成後可改為每元件一個資料夾
- 前綴：若 #12 決定改前綴，在階段 2 之前定案

**影響範圍**

- 64 個文檔頁引用 `@/components/ui/*`：產生的 Astro 保持相同路徑與 props，文檔頁不需修改
- Blade 使用者：等價測試保證輸出不變，不需 changeset；遷移中若刻意修正輸出，另寫 changeset
- 完成後同步更新 CLAUDE.md 的「NPM 套件打包」中 Blade 轉換器段落、`CONTRIBUTING.md`、`.prettierignore` 的 `src/components/ui/` 例外

**紀錄**：2026-11-27 完成（未提交；changeset `component-spec`）

- **階段 0 決策**（取代獨立 ADR）：
  - 撰寫格式採 TSX，但用 classic JSX factory `h`（`tsconfig.spec.json` 的 `jsxFactory`），不用 `jsxImportSource`——不必發布 / 解析一個 JSX runtime 套件，esbuild 與 tsc 都直接支援
  - 不採 Mitosis 等現成多框架編譯器：沒有 Blade / Astro 輸出、JSX 子集與 Cubby 需要的語意（`class:list` 合併、`$attributes` 位置、具名 slot fallback）不相容，自建 IR 的 emitter 只有數百行
  - IR 節點與運算式白名單定義在 `src/spec/ir.ts` / `src/spec/runtime.ts`；emitter 遇到不支援的組合在建置時直接失敗
- 全部 255 個元件改由 `src/components/spec/*.spec.tsx` 產生（Simple 模式 `simple()`），8 個 override 全部改為規格；刪除 `generate-blade-components.cjs`、`parser.cjs`、`transformers.cjs`、`class-resolver.cjs`、`js-expr.cjs` 與 `overrides/`
- 驗證：`scripts/spec/parity.mjs`（`npm run test:spec`）以 Astro Container API 與 illuminate/view 渲染同一組取樣 props，parse5 正規化後比對；遷移時以 `--ref-git HEAD` 對舊 `.astro` 做等價測試——只有刻意修正的兩處不同（Textarea 的 slot 被當成文字、Dropzone 輸出 `multiple="false"`，皆為舊版 Astro 的 bug）
- `test:blade` 移除黑名單規則，保留元件引用、未宣告變數、`php -l` 與 render smoke；取樣值改由產生的 `interface Props` 決定
- 待決策的結論：產生的 `.astro` **提交**（`spec:check` 逐字比對，PR diff 可直接看到輸出變化）；**不出貨 Astro 元件**（目前沒有需求，規格化後要出貨只需加 `files` 與 exports）；規格檔維持 `src/components/spec/` 依分類分檔，未改為每元件一個資料夾
- `src/components/ui/` 仍排除於 Prettier（格式由 emitter 決定），規格檔照常格式化
- 文件：`agent-guide/component-spec.md`

---

## 二、單一來源

### #4 元件中繼資料單一來源

**現況**

- 根目錄 `components.json`（105 KB）與 `llms.txt`（99 KB）都是手寫
- 同一份資訊還散在：README 元件分類表、`src/data/component-nav.ts`、`cubby-ui.d.ts` 的 `DATA_ATTRS`、文檔頁 Code 範例、Blade 的 `components.json` / README（由 `generate-ai-docs.cjs` 從 Astro 解析）
- 一致性靠 [check-component-sync.cjs](../scripts/check-component-sync.cjs)（257 行）與 [examples.spec.ts](../tests/e2e/examples.spec.ts)（1,406 行）守住。守門很完整，但新增一個元件仍要依 CLAUDE.md 的 Checklist 手動改 7 個以上的地方

**建議做法**

1. 元件規格（#3）承載 props、子元件、class 清單、ARIA、notes、分類與排序
2. 互動元件的 `data-cu-*` 與事件由 JS 元件定義宣告（#2 的 `dataAttrs` / `events`），`DATA_ATTRS` 由此產生
3. 範例改為獨立 HTML 檔（例如 `examples/button/variants.html`），同時供文檔預覽與 Code tab、`llms.txt`、`components.json` 的 `example`、E2E 使用
4. 由上述來源產生：`components.json`、`llms.txt`（手寫說明段落保留為 Markdown 片段，產生時合併）、README 分類表、`component-nav.ts`、`DATA_ATTRS`、Blade manifest / README
5. 長期目標結構（每元件一個資料夾）：

   ```
   src/components/button/
   ├── button.spec.tsx      # 元件規格（#3）
   ├── button.css
   ├── button.js            # 有互動時（#2）
   ├── examples/*.html      # 範例（文檔 / llms.txt / manifest / E2E 共用）
   └── docs.ts              # 文檔頁 i18n 文案
   ```

**完成條件**

- `components.json`、`llms.txt`、README 分類表、`DATA_ATTRS` 都是產生物（檔頭註明勿手改）
- `check:sync` 縮減為「產生物與來源一致」的單一檢查
- 新增元件的步驟縮減為：規格、CSS、（JS）、範例、文案

**紀錄**：2026-11-27 完成（未提交；changeset `meta-single-source`）

- 來源：`src/components/meta/<slug>.md`（JSON frontmatter = `components.json` 條目、本文 = `llms.txt` 段落；`_components.json` / `_llms.md` 為外層與版型）、`src/scripts/data-attrs.json`、`component-nav.ts`
- `npm run meta:build` 產生 `components.json`、`llms.txt`、README 元件分類表、`cubby-ui.d.ts` 的 `DATA_ATTRS` 區段與 `src/scripts/data-attrs.js`，皆帶「勿手改」註記（`components.json` 為 `$comment`、`llms.txt` 放檔尾以維持第一行 H1）；CI 跑 `meta:check`
- `check:sync` 改為以 meta 為準，`DATA_ATTRS` 雙向比對改對 `data-attrs.json`
- 範圍決定：`component-nav.ts` 維持為來源（文檔站導航本來就以它為準，再由它產生 README 表）；範例未拆成獨立 HTML 檔、未改為每元件一個資料夾——範例仍分別放在 meta 檔與文檔頁，由 `examples.spec.ts` 逐一執行守住正確性；`data-cu-*` 以集中的 `data-attrs.json` 宣告，而非散在各 JS 定義（`check:sync` 雙向比對原始碼，效果相同且產生 `DATA_ATTRS` 不需執行 JS）
- 新增元件的步驟見 `agent-guide/new-component.md`：規格、CSS、meta、（JS + data-attrs.json）、文案與文檔頁、導航
- 守門：`meta:build` / `meta:check` 先確認 meta 引用的 `cu-*` class 都定義在元件 CSS（與 `api-snapshot` 共用 `scripts/lib/css-classes.mjs`）。上線時抓到 v0.4.0 手寫文件的 6 處錯誤（Search Input、Filter Bar、File Input、Paragraph、Tooltip、Avatar `xl`），連同文檔頁掃出的 Label 頁 Tooltip、Tour class 表一併修正（changeset `fix-docs-classes`）

### #5 CLAUDE.md 瘦身

**現況**：CLAUDE.md 約 85 KB，每個 session 都會整份載入；內容已接近設計日誌（例如 forced colors 是一個超長段落、Rating 的所有細節）。AGENTS.md（18 KB）與它部分重疊。

**建議做法**

- CLAUDE.md 只留：專案概述、指令、硬性規範（命名、動畫、焦點環、disabled 等）、新增元件流程、文件索引（「做 X 時先讀 Y」）
- 元件與子系統細節移到 `agent-guide/`（已有 `style-guide.md`），例如 `forced-colors.md`、`blade.md`、`js-architecture.md`、`a11y-patterns.md`
- AGENTS.md 改為指向同一批文件，避免兩份各自漂移
- 注意 `docs/` 是文檔站的建置輸出目錄，不能放手寫文件

**完成條件**：CLAUDE.md 不超過 10 KB；移出的內容在 `agent-guide/` 都有對應檔案並從 CLAUDE.md 連結；逐段對照確認沒有資訊遺失。

**紀錄**：2026-11-27 完成（未提交）

- `AGENTS.md`（7 KB）改為唯一的 agent 索引：專案概觀、必守規則、常用指令、文件索引；`CLAUDE.md` 以 `@AGENTS.md` 引入，兩者不再各自漂移
- 細節移到 `agent-guide/`：`commands.md`、`directory-structure.md`、`new-component.md`、`component-spec.md`、`design-system.md`、`forced-colors.md`、`packaging-and-js.md`、`docs-site.md`、`style-guide.md`
- 逐段對照舊版 CLAUDE.md（比對全部 910 個 code token）：未出現在新文件中的只剩已移除的實作（`registry.js`、`TOP_CLASS`、Blade 轉換器與黑名單規則、ES5 規範）；元件 `.astro` 與 CSS 檔案的逐一清單改為指向 `component-nav.ts` 與規格（避免與實際檔案脫節）
- AGENTS.md 原本的逐元件 `data-*` 參考與 llms.txt 重複，移除並指向 `llms.txt` / `components.json`；「常見錯誤」移到 `llms.txt`（`_llms.md` 的 Common Mistakes），使用套件的 agent 也看得到

### #6 TODO.md 更新

**現況**：「無障礙缺口」與「Code Block」已在 0.3.0 完成（見 CHANGELOG 0.3.0），但仍未勾選；「文件與標記不一致」中 Dashboard 範例的 `<Label htmlFor>` 已是 0 處，llms.txt 的 Multi Select / Date Picker 範例已納入 `examples.spec.ts` 檢查，需確認後勾選。

**建議做法**：勾選已完成的項目；本文件作為後續工作的主清單，TODO.md 只留元件開發候選與命名考慮。

**紀錄**：2026-11-27 完成（未提交）：勾選 0.3.0 已完成的無障礙缺口與 Code Block；文件與標記不一致項目確認後勾選；TODO.md 開頭指向本文件，並記錄 #12 的名稱決定。

---

## 三、功能與品質缺口

### #7 Dropdown / Menubar 鍵盤與螢幕閱讀器

**現況**

- **Dropdown**：設了 `role="menu"` / `menuitem`，但開啟後焦點留在 trigger，方向鍵只切換 `cu-dropdown-item-highlight` class（[utils.js](../src/scripts/core/utils.js) 的 `navigateItems()` 不移動焦點，也不設 `aria-activedescendant`），螢幕閱讀器聽不到目前項目；沒有字元 typeahead
- **Menubar**（[menubar.js](../src/scripts/components/menubar.js)，76 行）：沒有 `role="menubar"` / `menu` / `menuitem`，沒有任何鍵盤處理
- **Bug**：Menubar 的 JSDoc 寫「Closes on outside click or Escape key」，但 document 級 Esc handler 沒有處理 `registry.menubars`，按 Esc 不會關閉
- 測試：`examples.spec.ts` 只驗證 Menubar 以 Enter 開啟，沒有 Menubar 專屬 spec；`dropdown.spec.ts` 78 行

**建議做法**（依 WAI-ARIA APG）

- **Dropdown（Menu Button）**：開啟時焦點移到第一個項目（以 ↑ 開啟時移到最後一個）；項目 roving tabindex；↑ / ↓ / Home / End 循環並略過停用項目；字元 typeahead；Esc 關閉並把焦點還給 trigger；Tab 關閉
- **Menubar**：根元素 `role="menubar"`，trigger 為 `menuitem`（帶 `aria-haspopup` / `aria-expanded`）；← / → 在選單間移動（已展開時跟著切換），↓ 開啟並進入選單；選單內操作同 Dropdown；Esc 關閉並回到 trigger
- Context Menu 已有的作法（`role="menu"` 取得焦點 + `aria-activedescendant`）抽成共用的 menu 邏輯，Dropdown / Menubar / Context Menu 三者共用
- 與 #1 的關係：#1 會把 Esc 關閉交給 Popover API，這裡的焦點管理邏輯可以沿用

**完成條件**

- Menubar Esc bug 先以獨立 patch 修正並補測試
- 新增 `menubar.spec.ts`；`dropdown.spec.ts` 補上鍵盤操作、焦點位置與 `role` 的斷言
- 文檔頁、`components.json`、`llms.txt` 的鍵盤說明同步更新

**紀錄**：2026-11-27 完成（未提交；changeset `menubar-escape`、`menu-keyboard`）

- Menubar Esc bug 先以獨立修正處理並補測試（`menubar-escape`）
- 新增 `core/menu.js`（APG Menu Button / Menubar 共用：roving 焦點、↑ / ↓ / Home / End、typeahead、略過停用項目、Enter / Space 執行、Esc 歸還焦點、Tab 關閉）；Dropdown、Menubar 改用它。Context Menu 保留原本的 `aria-activedescendant` 寫法（選單本身取得焦點，項目不需可聚焦），與 menu.js 共用項目查詢與 typeahead 以外的行為一致
- 行為改變：執行項目後關閉選單並歸還焦點；`menuitemcheckbox` / `menuitemradio` 與 `data-cu-menu-keep-open` 保持開啟（changeset 標註「行為改變」）
- 測試：新增 `menubar.spec.ts`；`dropdown.spec.ts` 補鍵盤、焦點位置、`role` 斷言；文檔頁、`components.json`、`llms.txt` 的鍵盤說明同步

### #8 事件命名統一

**現況**（`src/scripts/` 派發的 18 個自訂事件）

- `cu:multiselect:change` / `cu:multiselect:search`：屬性與 class 都是 `multi-select`（`data-cu-multi-select-*`、`cu-multi-select-*`）
- `cu:sortable:change`：屬性是 `data-cu-sortable-list` / `-item` / `-handle`，元件名為 Sortable List
- Dropdown、Popover、Menubar、Combobox、Multi Select、Date Picker、Mobile Nav 沒有開關事件；Dialog / Drawer / Alert Dialog 只有原生 `<dialog>` 的 `close`

**建議做法**

- 規則：`cu:<元件 kebab 名>:<動詞>`，元件名與 `data-cu-<元件>` 一致
- 改名的事件保留舊名稱同時派發至少一個 minor 版本，changeset 與文件標記棄用
- 補齊浮層的 `open` / `close` 事件（可併入 #2）

**完成條件**：事件清單寫進公開 API 文件（#13）；E2E 斷言過渡期新舊名稱都會派發；`cubby-ui.d.ts` 補上事件名稱與 `detail` 型別。

**紀錄**：2026-11-27 完成（未提交；changeset `event-names`，標註「棄用」）

- 規則 `cu:<元件>:<事件>`，元件名與 `data-cu-<元件>` 一致：`cu:multiselect:*` → `cu:multi-select:*`、`cu:sortable:change` → `cu:sortable-list:change`；舊名稱以 `legacyEvents` 在過渡期同時派發，`cubby-ui.d.ts` 標為 `@deprecated`，1.0 移除
- 浮層補齊 `open` / `close`（Dropdown、Popover、Menubar、Combobox、Multi Select、Date Picker、Context Menu、Command Palette、Dialog、Drawer、Alert Dialog、Mobile Nav、Speed Dial、Hover Card）；事件一律冒泡、可取消
- 事件清單寫進 `API.md` 與 `api-snapshot.json`；`cubby-ui.d.ts` 的 `CubbyUIEvents` 有名稱與 `detail` 型別；`core.spec.ts` 斷言過渡期新舊名稱都會派發

### #9 宣告瀏覽器支援基準、放寬 JS 語法

**現況**

- CSS 已使用 `:has()`、`@starting-style`、`transition-behavior: allow-discrete`、`color-mix()`，實際門檻約為 2023–2024 年的瀏覽器（`field-sizing` 屬於漸進增強）
- JS 依 CLAUDE.md 規範維持 ES5 寫法（`src/scripts/components/` 有 497 個 `var`、0 個 `const` / `let`）；`tsconfig.scripts.json` 的 `lib` 為 `es2017`
- README 與文檔站沒有說明支援哪些瀏覽器
- Playwright 只跑 Chromium（`playwright.config.ts` 只有 `chromium` project）

**問題**：ES5 寫法換不到任何相容性（CSS 已經擋掉舊瀏覽器），只增加程式碼長度與 `var` 作用域錯誤的風險；#1 的 Popover API 也需要明確基準。

**建議做法**

- 宣告基準，例如 Baseline 2024（Chrome / Edge / Firefox / Safari 2024 年之後的版本），寫進 README 與文檔站 Usage 頁
- esbuild 設定對應的 `target`；`tsconfig.scripts.json` 的 `lib` 提高；ESLint 加 `no-var` / `prefer-const`
- CLAUDE.md 移除「不要改用 ES2015+ 語法」規範
- 不必一次全改：#2 重構與新程式使用現代語法，舊模組在被修改時一併轉換
- Playwright 加上 Firefox 與 WebKit project（至少在 CI 跑互動元件 spec），Popover API 與焦點行為在 Safari 上的差異才測得到

**完成條件**：README 有瀏覽器支援段落；建置 target、`lib` 與 lint 規則一致；CI 在 Firefox 與 WebKit 跑過互動元件 spec。

**紀錄**：2026-11-27 完成（未提交；changeset `browser-baseline`）

- 基準：Baseline 2024（Chrome / Edge 120+、Firefox 121+、Safari 17.2+），寫進 README、文檔站 Usage 頁與 `llms.txt`
- `scripts/build-js.mjs` 的 `BROWSER_TARGETS` 同時用於 esbuild target 與 lightningcss；`tsconfig.scripts.json` 的 `lib` 提高為 `es2022`；ESLint 加 `no-var` / `prefer-const`，`src/scripts/` 全部改為 `const` / `let`
- Playwright 加 Firefox 與 WebKit project，CI 三種引擎都跑互動元件 spec（forced colors、剪貼簿、docs smoke 只在 Chromium：Playwright 只有 Chromium 支援 forced colors 模擬與剪貼簿權限）；macOS WebKit 的 Tab 不停在按鈕，以 `helpers.ts` 的 `pressTab()` 處理

### #10 移除 `TOP_CLASS`

**現況**：256 個檔案透過 `src/config.ts` 的 `TOP_CLASS` 組 class，但 CSS 中 873 種 `.cu-*` 選擇器是寫死的，Blade parser 也寫死 `TOP_CLASS = "cu"`。實際上無法改前綴，只增加模板的間接層與轉換器負擔。

**建議做法**：併入 #3 階段 3，規格檔直接寫 `cu-` 字面值，刪除 `TOP_CLASS`。若 #12 決定要支援自訂前綴，改以建置期替換實作（CSS 與產生的模板一起換），不在模板裡組字串。

**完成條件**：`TOP_CLASS` 移除；CLAUDE.md、AGENTS.md 中相關敘述同步更新。

**紀錄**：2026-11-27 完成（未提交）：`src/config.ts` 刪除，規格檔與 CSS 直接寫 `cu-` 字面值；文檔頁 Code Block 範例原本示範的 `TOP_CLASS` 改為 `SITE_NAME`；AGENTS.md 與 `agent-guide/design-system.md` 註明前綴不可設定。

### #11 CSS 分包、Tailwind 入口、RTL

**現況**

- `cubby-ui.min.css` 355 KB（gzip 34 KB），只能整包引入；其中有 319 個 `@supports (color: color-mix(in lab, red, red))` 區塊，是 Tailwind v4 為 `bg-primary/8` 這類半透明修飾自動產生的相容備援
- Tailwind 使用者要以 `@theme` 客製時，README 的作法是「複製 `src/styles/`」
- CSS 約有 147 處實體方向（`ml-`、`mr-`、`left-`、`right-` 等），邏輯方向（`ms-`、`me-`、`start-`、`end-`）只有 1 處；Tabs / Rating 的 JS 已處理 RTL，CSS 沒有

**建議做法**

1. 依分類或單元件輸出 CSS（例如 `dist/core/base.css` + `dist/core/components/button.css`），`exports` 加上對應路徑；全量檔維持不變
2. 匯出 Tailwind 原始碼入口（例如 `cubby-ui/tailwind.css`：theme + components，不帶 `source(none)`），Tailwind v4 專案直接 `@import`，以 `@theme` 覆寫 token
3. 研究在 #9 的基準下能否關閉或減少半透明修飾的 fallback
4. RTL（有需求時）：實體方向改為邏輯方向，文檔站加 `dir="rtl"` 預覽切換，E2E 加 RTL 截圖

**完成條件**：分包產物可單獨引入且不缺樣式（E2E 以單元件 CSS 載入 fixture 驗證）；Tailwind 入口在範例專案可以編譯；RTL 視需求另立項目。

**紀錄**：2026-11-27 完成（未提交；changeset `css-bundles`、`rtl`）

- 分包：`dist/core/css/base.css`（preflight + 全部 token + 焦點 + reduced motion）與 10 個分類包（typography / basic / forms / data-display / feedback / overlay / navigation / content / layout / ai），`exports` 加 `cubby-ui/css/*`；全量檔維持。**範圍決定：依分類而非單元件**——共用結構（`listbox.css` 由 Combobox / Multi Select 共用、浮層共用 token）讓單元件檔需要額外的相依宣告，分類包 gzip 2–9 KB 已足以按需引入
- Tailwind 入口：`cubby-ui/tailwind.css`（`dist/tailwind/`：theme + motion + components，不帶 `source(none)`），Tailwind v4 專案 `@import` 後以 `@theme` 覆寫
- color-mix fallback：基準內的瀏覽器都支援 `color-mix()`，建置時以 `unwrapColorMixFallbacks()` 展開 Tailwind 產生的 `@supports` 區塊（319 → 0），壓縮改用 lightningcss；`cubby-ui.min.css` 355 KB（gzip 34 KB）→ 313 KB（gzip 29 KB）
- `tests/e2e/css-bundles.spec.ts`：每個分類包 + base 單獨載入時，該分類 fixture 的 computed style 與完整包相同；fallback 展開邏輯；Tailwind 入口在暫存專案可編譯
- RTL：元件 CSS 的水平方向改為邏輯屬性（以 LTR 全部 fixture 與範例的 computed style 逐一比對確認 LTR 輸出不變），刻意保留實體方向的用法記錄在 `agent-guide/design-system.md`；文檔站元件預覽加 RTL 切換（`ComponentPreview` 的 RTL 按鈕，`docs-smoke.spec.ts` 驗證）；`tests/e2e/rtl.spec.ts` 驗證鏡像。補測試時發現可捲動 Tabs 的分頁列（`inline-flex`）會撐到內容寬、根本不會捲動（LTR 也壞），一併修正並讓捲動按鈕依書寫方向運作（`tabs-scroll.spec.ts`）；Back to Top 的 `cu-back-to-top-left` 原本沒有樣式，補上（起始側角落）。已知限制：Timeline alternating / horizontal 在 RTL 不鏡像（2026-11-28 已修正：基礎版實際上也未改為邏輯屬性，三種排列一併處理，`rtl.spec.ts` 補鏡像斷言）

---

## 四、發布與定位

### #12 名稱、前綴、發布方式定案

**現況**

- TODO.md 仍在列名稱候選（Cubby、Caddy、Framekit、Nook…）
- README 寫「此為私有套件，可透過 git URL 安裝」，同時把 unpkg CDN 標為「推薦」的安裝方式；沒有發布到 npm 時 unpkg 無法使用。`.changeset/config.json` 的 `access` 為 `public`
- `prepare` 會在安裝時執行 `build:all`：以 git URL 安裝的使用者要在本機跑 Tailwind CLI、esbuild、terser 與 Blade 轉換
- `cu-` 前綴綁著 Cubby 這個名字

**建議做法**

1. 先定名稱，再決定前綴是否跟著改。1.0 之後改前綴是代價最高的破壞性變更（使用者所有的 HTML、Blade 與文件都要改）
2. 決定公開或私有：
   - **公開**：發布到 npm（`files` 帶預建的 `dist/`），CDN 說明才成立；`prepare` 改為只供開發用或移除，由 `prepublishOnly` 建置
   - **私有**：README 移除 CDN 推薦，改寫 GitHub Packages 或 release tarball 的安裝方式，避免在使用者端建置（例如 CI 在打 tag 時把 `dist/` 推到 release 分支）
3. 若要改前綴，安排在 #3 階段 2 之前，與 #10 一起處理

**完成條件**：README 的安裝方式與實際發布方式一致；使用者安裝時不需要執行建置。

**紀錄**：2026-11-27 定案並完成（未提交；changeset `npm-publish`）

- 名稱：維持 **Cubby UI**（npm `cubby-ui`、前綴 `cu-`），理由與候選記錄在 TODO.md；第一次發布前需確認 npm 名稱可用
- 發布：公開到 npm。`.github/workflows/release.yml` 以 Changesets 開「Version Packages」PR，合併後 `npm run release`（`changeset publish`，`publishConfig.provenance`）並把 `npm pack` 的 tarball 附在 GitHub Release；`prepublishOnly` 建置，`files` 帶預建的 `dist/`
- README 的安裝方式改為 npm / CDN（jsDelivr、unpkg）/ Release tarball，皆不需在使用者端建置；git URL 安裝保留為「需要未發布變更時」的方式（會執行 `prepare`，README 已說明需要 devDependencies）
- 尚待維護者執行：設定 repo secret `NPM_TOKEN` 後才會實際發布

### #13 定義公開 API 契約

**建議做法**

- 文件列出穩定介面：CSS class、`data-cu-*`、事件名稱與 `detail`、CSS 變數（token）、JS API、Blade 元件名稱與 props、（若出貨）Astro props
- 棄用政策：移除或改名前，至少保留一個 minor 版本的別名；changeset 標記「破壞性變更」或「棄用」
- 自動化：產生「公開介面快照」（CSS class 清單、`DATA_ATTRS`、事件、token、Blade props），CI 比對快照差異；有移除或改名但沒有對應 changeset 時失敗
- 1.0 進入條件：#1、#2、#3、#7、#8、#12 完成

**完成條件**：契約文件與快照檢查上線；1.0 進入條件全部達成。

**紀錄**：2026-11-27 完成（未提交）

- `API.md`：公開介面範圍、不屬於公開介面的部分、SemVer 與棄用政策（新舊並存至少一個 minor、changeset 標註「棄用」/「破壞性變更」/「行為改變」）、變更流程與 1.0 進入條件
- `scripts/api-snapshot.mjs` + `api-snapshot.json`：CSS class、CSS 變數、`data-cu-*`、互動元件、事件、JS API、Blade 元件與 props；有移除或改名但 `.changeset/` 沒有標註的 changeset 時 `api:snapshot` 拒絕更新、CI 的 `api:check` 失敗
- `tests/types/`（`npm run test:types`）以使用者角度型別檢查出貨的 `dist/` 型別
- 1.0 進入條件中的 #1、#2、#3、#7、#8、#12 皆已完成；剩下移除過渡期舊事件名稱並發布 1.0，屬於維護者的發版決定

### #14 產品定位與擴張原則

- **核心價值**：不用 shadow DOM、以 CSS class 組裝的 HTML，可以直接複製貼上、用 Tailwind 覆寫；任何新的輸出目標都不能破壞這點
- 不建議改成 Web Components（shadow DOM 會讓 class 與 Tailwind 覆寫失效）
- #3 的規格架構讓新增輸出目標的成本變低，但是否新增仍以實際需求決定；建議優先順序：Blade（現有）→ Livewire / Alpine 相容性（#2 的自動初始化）→ 其他框架包裝
- 新增目標的方式：寫一個 emitter，並加入跨目標一致性測試；不另外手寫元件
- `references/` 下的框架計畫（React、Vue、Svelte、Lit、Web Components、Alpine 等）在 #3 完成後依此原則重新評估

---

## 決策紀錄

| 事項 | 相關項目 | 決定 |
|------|----------|------|
| 套件名稱、是否改前綴 | #12、#10、#3 | 維持 Cubby UI / `cubby-ui` / `cu-`（#12） |
| 公開發布或維持私有 | #12 | 公開到 npm，Changesets + GitHub Actions 發布（#12） |
| 瀏覽器支援基準 | #9、#1 | Baseline 2024（#9） |
| 規格撰寫格式 | #3 | TSX + classic JSX factory `h`，不採現成多框架編譯器（#3） |
| 產生的 `.astro` 是否提交 | #3 | 提交，`spec:check` 逐字比對（#3） |
| 是否出貨 Astro 元件 | #3 | 暫不出貨（#3） |
| 是否支援 RTL | #11 | 支援：CSS 邏輯屬性 + 文檔預覽切換（#11） |
| 浮層 popover 模式 | #1 | `manual`，關閉由元件處理（#1） |
| CSS 分包粒度 | #11 | 依分類（#11） |

## 附錄：盤點數據（2026-11-27，v0.4.0）

| 項目 | 數值 | 來源 |
|------|------|------|
| 互動元件 JS 模組 | 40 個 | `src/scripts/components/` |
| `cubby-ui.min.js` | 81 KB（gzip 19 KB） | `npm run build` |
| `cubby-ui.min.css` | 355 KB（gzip 34 KB） | `npm run build` |
| CSS 中的 color-mix fallback 區塊 | 319 個 | `@supports (color: color-mix(in lab, red, red))` |
| Astro 元件 | 255 個 | `src/components/ui/` |
| 元件文檔頁 | 97 頁 | `src/pages/components/` |
| 引用 Astro 元件的文檔頁 | 64 頁 | `src/pages/` |
| Blade 轉換器 | 約 2,500 行 + 8 個 override | `scripts/generate-blade-components.cjs`、`scripts/blade/` |
| Blade 語法 / 黑名單檢查 | 708 行 | `scripts/blade/test-blade-syntax.cjs` |
| E2E | 25 個 spec，約 11,000 行 | `tests/e2e/` |
| `components.json` / `llms.txt` | 105 KB / 99 KB（手寫） | 根目錄 |
| `CLAUDE.md` / `AGENTS.md` | 85 KB / 18 KB | 根目錄 |
| 使用 `TOP_CLASS` 的檔案 | 256 個 | `src/` |
| CSS 寫死的 `.cu-*` 選擇器 | 873 種 | `src/styles/components/` |
| `src/scripts/components/` 的 `var` / `const` + `let` | 497 / 0 | — |
| Playwright 瀏覽器 | 僅 Chromium | `playwright.config.ts` |
