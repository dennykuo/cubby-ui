# 新增 / 修改元件

## 新增元件完整 Checklist

1. **CSS**：在 `src/styles/components/` 建立獨立 `.css` 檔（`cu-` 前綴），並在 `src/styles/components.css` 的 `@layer components` 對應分類區塊（TYPOGRAPHY / BASIC / FORMS / DATA DISPLAY / CONTENT / FEEDBACK / OVERLAY / NAVIGATION / LAYOUT / AI）加入 `@import`。分類 CSS 包（`dist/core/css/<分類>.css`）依這些區塊產生，放錯區塊會讓按需引入的使用者缺樣式；區塊要與 `component-nav.ts` 的分類相同（meta 的 `category` 也要一致，`meta:check` 會擋），樣式不要寫進其他分類元件的檔案，跨分類共用的 keyframes 放 `motion.css`（`css-bundles.spec.ts` 會擋）
2. **元件規格**：在 `src/components/spec/` 對應分類的 `*.spec.tsx` 新增規格（只有 class + slot 的子元件用 `simple()`），執行 `npm run spec:build` 產生 `src/components/ui/<Name>.astro`；寫法與限制見 [`component-spec.md`](./component-spec.md)。**不要手寫 `.astro` 或 Blade**
3. **元資料**：在 `src/components/meta/<slug>.md` 新增 JSON frontmatter（`components.json` 條目：`cssClasses`、`dataAttributes`、`aria`、`notes`、`example`）與本文（`llms.txt` 段落：CSS class 清單 + HTML 範例），執行 `npm run meta:build` 產生 `components.json`、`llms.txt` 與 README 元件分類表
4. **i18n 翻譯**：在 `src/i18n/pages/components/` 建立翻譯檔（`Record<Locale, {...}>`，含 en / zh-tw；頂層 `description` 為該頁專屬的一句描述）
5. **文檔頁面**：在 `src/pages/components/` 建立頁面（`ComponentPreview` 展示，Preview + Code 兩個 tab；`getLocaleFromUrl` + `useTranslations`；`<Layout … description={t.description}>`；inline code 用 `cu-code`；code 範例使用 `cu-` class，不用原始 Tailwind utilities）
6. **導航**：在 `src/data/component-nav.ts` 對應陣列（layouts / basic / typography / navigation / dataDisplay / content / forms / feedback / overlay / ai）加一筆；README 元件分類表由 `meta:build` 依它產生
7. **互動元件 JS**（有互動的元件）：見 [`packaging-and-js.md`](./packaging-and-js.md) 的「新增互動元件」——在 `src/scripts/components/` 以 `defineComponent()` 定義（宣告 `events`、document 級處理用 `ctx.on()` 或 `listeners`、需要時提供 `suspend` / `resume` / `update`），加進 `src/scripts/components/index.js`；新的 `data-cu-*` 加到 `src/scripts/data-attrs.json` 後 `npm run meta:build`；ESM 型別在 `src/scripts/types/esm-component.d.ts` 補宣告；`npm run type-check:scripts` 與 `npm run lint` 須通過
8. **浮層**（下拉、彈出類）：面板用 `core/floating.js` 的 `createFloating()` 放進 top layer 並定位，不要自己算 `position: absolute`；選單類鍵盤用 `core/menu.js`（APG Menu Button）
9. **Dark / Light mode**：切換 `.dark` 確認色彩 token、邊框、陰影；半透明色用 `color-mix(in srgb, var(--color-*) N%, transparent)`，不寫死 HSL
10. **CSS 規範驗證**：
    - 方向：水平方向一律用**邏輯屬性**（`ms-*` / `me-*`、`ps-*` / `pe-*`、`start-*` / `end-*`、`border-s` / `border-e`、`rounded-s-*`、`text-start`），只有與書寫方向無關的視覺（例如以 `translate` 置中）才用 `left` / `right`；沒有邏輯版本的（漸層方向、需要鏡像的箭頭圖示）以 `:dir(rtl)` 覆寫；刻意保留實體方向的類型見 [`design-system.md`](./design-system.md) 的「書寫方向」。在 `tests/e2e/fixtures/rtl.html` 加元件、`rtl.spec.ts` 加斷言
    - Disabled：`disabled:pointer-events-none disabled:opacity-50 disabled:bg-muted disabled:text-muted-foreground`（帶 hover border 的輸入元件額外加 `disabled:hover:border-input`）
    - Transition：具體屬性（`transition-colors`、`transition-shadow`、`transition-opacity`）+ 明確 `duration-150` 或 `duration-200`，禁止 `transition-all`
    - Focus ring：導航 / 互動元素 `focus-visible:ring-1 focus-visible:ring-ring/30`；關閉按鈕 `ring-ring/40`
    - Forced colors：只靠底色 / 文字色 / 陰影表達的狀態在檔尾加 `@media (forced-colors: active)`，慣例見 [`forced-colors.md`](./forced-colors.md)；在 `tests/e2e/fixtures/forced-colors.html` 加狀態、`forced-colors.spec.ts` 加斷言
11. **驗證**：`npm run build` 後跑 `npm run test:e2e`（有 JS 互動的元件在 `tests/e2e/` 加 fixture 與 spec，並在 `examples.spec.ts` 的 `PART_ROOT` / `ROOT_PARTS` / `PROBES` 補規則）；`npm run build:blade && npm run test:blade && npm run test:spec`；`npm run check:sync`、`meta:check`、`spec:check`
12. **公開介面**：`npm run api:snapshot` 更新 `api-snapshot.json`（新增項目不需 changeset 標註，但要附一個描述新元件的 changeset）
13. **dev 驗證**：`npm run dev` 確認 `i18n:routes` 產生 `src/pages/zh-tw/components/` 路由，en / zh-tw 皆正常

## 修改已有元件時的額外確認

- 改 HTML 結構或 props → 改規格後 `npm run spec:build`，`npm run test:spec` 確認 Astro / Blade 輸出一致；重構規格而預期輸出不變時加 `--ref-git HEAD` 與舊版比對
- 改 class 名稱 / `data-*` 屬性 / 事件 / Blade prop → 屬於公開介面（[`API.md`](../API.md)）：同步 `src/components/meta/`、文檔頁範例、`data-attrs.json`，`npm run api:snapshot`；移除或改名需要先棄用（新舊並存一個 minor）並在 changeset 標註「棄用」或「破壞性變更」
- 改視覺設計 → 確認 dark / light、forced colors 與 RTL（`dir="rtl"`）皆正確
- 改文案 → 先 grep 測試中的文字錨點（`examples.spec.ts`、`docs-smoke.spec.ts` 等）
