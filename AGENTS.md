# Cubby UI — Agent 指南

給 AI agent 與貢獻者的索引：必守規則、常用指令，以及各主題的詳細文件位置。`CLAUDE.md` 以 `@AGENTS.md` 引入本檔，兩者不重複維護。

## 專案概觀

Cubby UI 是框架無關的 UI 元件庫（風格類似 shadcn/ui），出貨三種產物：

- **CSS**（`cu-*` class，Tailwind CSS v4 編譯；完整包、10 個分類包、給 Tailwind 專案的原始碼入口）
- **互動 JS**（Vanilla JS，`data-cu-*` 屬性驅動；UMD + ESM 按需引入）
- **Laravel Blade 匿名元件**（`<x-cu.*>`，由元件規格產生）

文檔站以 Astro 5 建置（`src/pages/`，部署到 GitHub Pages），Astro 元件（`src/components/ui/`）只供文檔站使用。改版計畫與決策紀錄在 [`references/PLAN-4.md`](./references/PLAN-4.md)；公開介面契約在 [`API.md`](./API.md)。

## 語言

使用繁體中文。中文字元和英文字元之間加一個半形空白。元件名稱（Button、Card…）兩種語言都維持英文。

## 必守規則

**產生檔不要手改**（改來源後重新產生，CI 以 `*:check` 比對）：

| 產生檔 | 來源 | 指令 |
|--------|------|------|
| `src/components/ui/*.astro`、`dist/laravel/**` | 元件規格 `src/components/spec/*.spec.tsx` | `npm run spec:build` / `build:blade` |
| `components.json`、`llms.txt`、README 元件分類表 | `src/components/meta/*.md`、`component-nav.ts` | `npm run meta:build` |
| `src/scripts/data-attrs.js`、`cubby-ui.d.ts` 的 `DATA_ATTRS` 區段 | `src/scripts/data-attrs.json` | `npm run meta:build` |
| `api-snapshot.json` | CSS / JS / 規格的公開介面 | `npm run api:snapshot` |
| `CHANGELOG.md` | `.changeset/*.md` | `npm run version-packages`（發版時） |
| `src/pages/zh-tw/` | `src/pages/` | `i18n:routes`（dev / build 自動） |

**變更與相容性**

- 每個使用者可感知的變更都附一個 changeset（`.changeset/*.md`，格式見 `.changeset/README.md`）
- class、`data-cu-*`、事件、JS API、Blade props 是公開介面：移除或改名先棄用（新舊並存至少一個 minor，`cubby-ui.d.ts` 標 `@deprecated`），changeset 標註「棄用」/「破壞性變更」；行為改變標註「行為改變」。`api:check` 會擋下沒有標註的移除
- commit 訊息不加 Co-Authored-By

**CSS**（詳見 `agent-guide/design-system.md`）

- class 一律 `cu-` 前綴（字面寫死，沒有可設定的前綴）；命名 `cu-{component}[-{part}][-{variant|size|state|modifier}]`
- 水平方向用邏輯屬性（`ms-*` / `me-*`、`ps-*` / `pe-*`、`start-*` / `end-*`、`border-s` / `border-e`），支援 `dir="rtl"`；例外（名稱帶方向的 class、JS 以實體座標計算的元件）見 `agent-guide/design-system.md`「書寫方向」
- Transition 用具體屬性 + 明確 `duration-150` / `duration-200`，禁止 `transition-all`
- 半透明語意色用 `color-mix(in srgb, var(--color-*) N%, transparent)`，不寫死 HSL
- Focus ring：導航 / 互動元素 `focus-visible:ring-1 focus-visible:ring-ring/30`、關閉按鈕 `ring-ring/40`
- Disabled：`disabled:pointer-events-none disabled:opacity-50 disabled:bg-muted disabled:text-muted-foreground`
- 只靠顏色 / 陰影表達的狀態要有 forced colors 樣式（`agent-guide/forced-colors.md`）；視覺改動要確認 dark / light、forced colors、RTL

**互動 JS**（詳見 `agent-guide/packaging-and-js.md`）

- 每個元件以 `defineComponent()` 定義、加進 `src/scripts/components/index.js`；document 級監聽用 `ctx.on()` 或定義的 `listeners`，事件用 `ctx.emit()`（`cu:<component>:<event>`）
- 浮層用 `core/floating.js`（top layer + 翻轉定位）、選單鍵盤用 `core/menu.js`（APG）、`<dialog>` 類用 `core/overlay.js`
- 狀態放在 `data-*` 屬性；語法以 Baseline 2024（ES2022）為準，`const` / `let`；型別以 JSDoc 收斂（`checkJs`），元素 expando 宣告在 `globals.d.ts`，不改對外的 `cubby-ui.d.ts`
- Toast 等動態內容用 DOM API（`textContent` / `createElement`），不用 `innerHTML`

**文檔站**（詳見 `agent-guide/docs-site.md`）

- 站內連結不可寫死 `href="/..."`：文檔頁用 `localizePath()`、其他根路徑用 `withBase()`、比對目前路徑前先 `stripBase()`（`check:links` 會擋）
- 每個使用 `Layout` 的頁面都傳 `description`（元件頁為 `t.description`）
- 頁面 i18n：`getLocaleFromUrl(Astro.url)` + `useTranslations(xxxPage, locale)`；含 HTML 的翻譯用 `set:html`；程式碼範例不翻譯
- 文檔站自身的 Header / Sidebar 使用 `cu-*` class（dog-fooding），不重寫 inline Tailwind

**測試**

- 行為改動（分支、狀態、鍵盤、事件、輸出）先寫會紅的測試：互動元件在 `tests/e2e/`（fixture 只載入 `dist/` 產物），元件輸出差異由 `test:spec` 抓
- 改文案前先 grep 測試中的文字錨點
- 日常跑快的那層（單一 spec、`--project=chromium`、`spec:check` / `meta:check`）；推 PR 前跑 `npm run test` 全套與 `build:docs` 後的 docs smoke

## 常用指令

```bash
npm run dev                  # 文檔站開發伺服器
npm run build                # dist/ CSS + JS（E2E 前需要）
npm run build:blade          # dist/laravel/（由規格產生）
npm run build:docs           # docs/（SITE_URL / BASE_PATH 模擬部署）
npm run spec:build           # 規格 → src/components/ui/*.astro
npm run meta:build           # meta → components.json / llms.txt / README 表 / DATA_ATTRS
npm run api:snapshot         # 更新公開介面快照
npm run test                 # check:sync → meta:check → spec:check → api:check → test:types → test:blade → test:spec → test:e2e
npx playwright test tests/e2e/dropdown.spec.ts --project=chromium   # 快的那層
npm run type-check && npm run lint && npm run format:check
npm run changeset            # 新增 changeset
```

每個指令的完整說明（參數、檢查內容、環境需求）見 [`agent-guide/commands.md`](./agent-guide/commands.md)。

## 詳細文件

| 主題 | 檔案 |
|------|------|
| 全部 npm scripts 與測試內容 | [`agent-guide/commands.md`](./agent-guide/commands.md) |
| 目錄結構 | [`agent-guide/directory-structure.md`](./agent-guide/directory-structure.md) |
| 新增 / 修改元件 checklist | [`agent-guide/new-component.md`](./agent-guide/new-component.md) |
| 元件規格（Astro / Blade 單一來源）寫法與語意對齊規則 | [`agent-guide/component-spec.md`](./agent-guide/component-spec.md) |
| 設計系統、CSS 命名、各元件視覺規範 | [`agent-guide/design-system.md`](./agent-guide/design-system.md) |
| Forced colors（Windows 高對比）慣例 | [`agent-guide/forced-colors.md`](./agent-guide/forced-colors.md) |
| 套件產物、互動 JS 架構、ARIA、公開 API、型別檢查、Prettier | [`agent-guide/packaging-and-js.md`](./agent-guide/packaging-and-js.md) |
| 文檔站：部署、SEO、站內路徑、i18n、側邊欄、對齊 | [`agent-guide/docs-site.md`](./agent-guide/docs-site.md) |
| 視覺風格 | [`agent-guide/style-guide.md`](./agent-guide/style-guide.md) |
| 元件用法（class、`data-cu-*`、範例、常見錯誤；文件引用的 class 由 `meta:check` 確認存在） | [`llms.txt`](./llms.txt)、[`components.json`](./components.json) |
| 公開介面與棄用政策 | [`API.md`](./API.md) |
| 貢獻流程 | [`CONTRIBUTING.md`](./CONTRIBUTING.md) |
