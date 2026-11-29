# 貢獻指南

感謝你考慮為 Cubby UI 貢獻。本文件說明開發流程、元件新增規範與品質要求。

## 專案性質

Cubby UI 是框架無關的 UI 元件庫，風格類似 shadcn/ui，使用純 HTML + Tailwind CSS。元件設計為可直接複製貼上使用，不依賴 React、Vue 或任何前端框架。示範文檔站使用 Astro 構建。

> **核心原則：每個 `cu-` CSS class 自包含、可單獨複製貼上。** 這是專案最大賣點，任何重構都不得犧牲它（例如不要把元件的 focus ring、disabled 樣式抽成必須額外引入的 utility class）。

設計細節見 [DESIGN.md](./DESIGN.md)；給 AI 代理的指南見 [AGENTS.md](./AGENTS.md)（詳細規範在 [agent-guide/](./agent-guide/)）。

## 開發環境

Node.js 版本以根目錄 `.nvmrc` 為準（目前為 24，CI 與部署 workflow 也由此讀取），可用 `nvm use` 切換。

> Node 24 隨附 npm 11，預設不執行相依套件的 install script，`npm install` 結尾會列出被略過的套件（`esbuild`、`sharp`、`@parcel/watcher`）。它們都有平台預編譯檔可用，略過不影響建置與測試，可忽略該警告。

```bash
npm install          # 安裝依賴
npm run dev          # 啟動 Astro 開發伺服器（自動同步 i18n 路由）
npm run build        # 建置 NPM 套件至 dist/（CSS 完整包與分類包、UMD + ESM JS、Tailwind 原始碼入口、型別）
npm run build:blade  # 由元件規格產生 Laravel Blade 匿名元件與 AI 文件
npm run build:docs   # 建置文檔站
npm run spec:build   # 由元件規格（src/components/spec/）產生 src/components/ui/*.astro
npm run meta:build   # 由 src/components/meta/ 等來源產生 components.json、llms.txt、README 分類表、DATA_ATTRS
npm run api:snapshot # 更新公開介面快照 api-snapshot.json（見 API.md）
npm run type-check   # astro check + type-check:scripts（互動 JS）+ type-check:spec（元件規格）
npm run lint         # ESLint 檢查 src/scripts/（正確性規則與 no-var / prefer-const，無排版規則）
npm run format       # Prettier 格式化（format:check 只檢查，CI 會執行）
npm run check:sync   # 元件清單跨來源同步檢查 + data-cu-* 與 data-attrs.json 對照
npm run check:links  # 文檔站站內連結檢查（需先 build:docs；BASE_PATH 與建置時相同）
npm run test:blade   # Blade 回歸測試（元件引用 / 未宣告變數 / php -l / illuminate/view 渲染）
npm run test:spec    # 元件規格等價比對：Astro 與 Blade 在相同 props 取樣下 HTML 一致；按鈕 / 連結要有無障礙名稱
npm run test:types   # 以使用者角度型別檢查出貨的 .d.ts（需先 npm run build）
npm run test:e2e     # Playwright 互動元件測試，Chromium / Firefox / WebKit（需先 npm run build）
npm run test         # check:sync → meta:check → spec:check → api:check → test:types → test:blade → test:spec → test:e2e
```

> macOS 若使用 npm ≥ 10.9 遇到 `npm ci` 的 `Invalid Version` 錯誤，請先 `npm install` 重新生成 lock。

## 提交前檢查（CI 會驗證）

PR 推送後 `.github/workflows/ci.yml` 會執行以下檢查，請先在本機確認通過：

- `npm run check:sync` — 元件清單在各來源（`component-nav.ts` / 頁面 / i18n / CSS / `src/components/meta/`）一致；`src/scripts/` 各模組使用的 `data-cu-*`（含 `el.dataset.cuXxx` camelCase 存取）與 `src/scripts/data-attrs.json` 雙向一致
- `npm run meta:check` / `npm run spec:check` — 產生的檔案（`components.json`、`llms.txt`、README 分類表、`DATA_ATTRS`、`src/components/ui/*.astro`）都是最新的
- `npm run api:check` — 公開介面快照為最新；有移除或改名時 `.changeset/` 須有標註「破壞性變更」或「棄用」的 changeset（見 `API.md`）
- `npm run type-check` — 0 errors（`astro check`、`src/scripts/` 互動 JS 與元件規格）
- `npm run lint` — ESLint 0 problems（範圍 `src/scripts/`）
- `npm run format:check` — Prettier 格式一致（提交前先 `npm run format`；產生的 `src/components/ui/`、Markdown、`llms.txt` 不格式化，原因見 `.prettierignore`）
- `npm run build` 與 `npm run build:blade` — 建置通過
- `npm run test:types` — 出貨型別可被外部專案使用
- `npm run test:spec` — 每個元件的 Astro 與 Blade 輸出一致（以 Astro Container API 與 `illuminate/view` 渲染相同的 props 取樣），且按鈕 / 連結都有無障礙名稱
- `npm run test:blade` — Blade 回歸通過（CI 加 `--require-render`：以 `illuminate/view` 渲染每個元件，需 PHP 8.2+ 與 Composer；本機未安裝時自動略過 render 步驟）。依賴版本鎖定於 `tests/blade-render/composer.lock`，升級時在該目錄執行 `composer update` 並一併提交 lock
- `npm run check:links` — 文檔站所有站內連結帶 base 且目標存在（CI 以 `SITE_URL=https://dennykuo.github.io` + `BASE_PATH=/cubby-ui` 建置文檔站，與 GitHub Pages 部署設定相同；有 `SITE_URL` 才會產生 sitemap 與 canonical）
- `npm run test:e2e` — Playwright 互動元件測試在 Chromium、Firefox、WebKit 通過（剪貼簿與 forced colors 等瀏覽器限制相關的 spec 只在 Chromium 跑；CI 會先 `npx playwright install --with-deps chromium firefox webkit` 與 `npm run build:docs`，讓 `docs-smoke.spec.ts` 逐頁驗證文檔站；設 `BASE_PATH` 時在子路徑下伺服，同源資源 404 即失敗）

本機重現 CI 的文檔站檢查：

```bash
SITE_URL=https://dennykuo.github.io BASE_PATH=/cubby-ui npm run build:docs
BASE_PATH=/cubby-ui npm run check:links
BASE_PATH=/cubby-ui npm run test:e2e
```

### E2E 測試

- 測試對象是 `dist/core/cubby-ui.{css,js}` 出貨產物，不是 Astro 文檔站；先 `npm run build` 再跑
- fixture 放在 `tests/e2e/fixtures/*.html`，spec 放在 `tests/e2e/*.spec.ts`，透過 `openFixture(page, "name")` 載入
- 新增互動元件時，至少補一個 fixture 與涵蓋「開啟 / 關閉 / 鍵盤 / ARIA」的 smoke test
- 以鍵盤移動焦點時用 `helpers.ts` 的 `pressTab(page)`：macOS 的 WebKit 預設 Tab 不會停在按鈕與連結（比照 Safari），helper 會改按 Option+Tab
- `examples.spec.ts` 會把 `components.json` 的 `example`、`llms.txt` 的 HTML 範例與文檔頁 Code 範例（`docs/` 的 `data-cu-preview-code`）逐一放進只載入 `dist/` 產物的頁面，檢查照抄即可運作：JS 必要的 `data-cu-*` 屬性與結構、觸發器可鍵盤操作（`<button>` / `<a href>`）、無巢狀互動元素、表單類元件按鈕有 `type="button"`、label 有關聯控制項、範例不自帶重新實作元件的 `<script>`，並實際操作元件確認 cubby-ui.js 有接手。新增互動元件時請在 spec 的 `PART_ROOT` / `ROOT_PARTS` / `PROBES` 補上規則；只能靠修改 JS 解決的已知限制登記在 `KNOWN_JS_LIMITATIONS` 並註明原因
- 無法下載 Playwright 瀏覽器的環境（離線、受限網路）可用既有 Chromium：
  `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/path/to/chrome npm run test:e2e`

## 新增元件 Checklist

1. **CSS** — 在 `src/styles/components/` 建立 `.css` 檔（`cu-` 前綴、方向用邏輯屬性 `ms-` / `me-` / `start-` / `end-`），在 `src/styles/components.css` 對應分類區塊加 `@import`（分類 CSS 包依此區段產生）
2. **元件規格** — 在 `src/components/spec/` 對應分類的 `*.spec.tsx` 以 `defineComponent()` 定義（props、模板、`UserClass` / `Rest` 位置；只有 class + slot 的子元件用 `simple()`），在 `src/components/spec/index.ts` 收錄；`npm run spec:build` 產生 `src/components/ui/<Name>.astro`，`npm run test:spec` 確認 Astro 與 Blade 一致。寫法見 `src/spec/runtime.ts` 與既有規格
3. **i18n** — 在 `src/i18n/pages/components/` 建立翻譯檔（en + zh-tw）
4. **文檔頁面** — 在 `src/pages/components/` 建立（用 `ComponentPreview` 展示，範例使用 `cu-` class 系統）；`<Layout>` 必須傳入 `description={t.description}`，翻譯檔頂層 `description`（en / zh-tw）寫成該頁專屬的一句描述（作為 meta description 與 `og:description`，可含 `<code>`，輸出時自動轉純文字）。漏傳會退回站台預設描述，`docs-smoke.spec.ts` 的 SEO 測試會失敗
5. **導航** — 在 `src/data/component-nav.ts` 對應分組加一筆（README 分類表由 `npm run meta:build` 產生）
6. **中繼資料** — 新增 `src/components/meta/<slug>.md`（frontmatter 為 `components.json` 的條目、本文為 `llms.txt` 的段落），在 `_components.json` 與 `_llms.md` 加入位置，執行 `npm run meta:build`
7. **互動 JS**（如需）— 在 `src/scripts/components/` 新增模組 `export default defineComponent({ name, selector, events, setup(el, ctx) { … } })`，在 `src/scripts/components/index.js` 的清單加一行；document 級監聽用 `ctx.on()`（destroy 時自動停止），事件用 `ctx.emit()`（`cu:<name>:<事件>`），計時器 / window 監聽在回傳的實例提供 `suspend()` / `resume()`，浮層用 `core/floating.js`、選單用 `core/menu.js`；新的 `data-cu-*` 加進 `src/scripts/data-attrs.json` 並 `npm run meta:build`；事件型別補進 `cubby-ui.d.ts` 的 `CubbyUIEvents`
8. **驗證** — `npm run check:sync`、`npm run meta:check`、`npm run spec:check` 全綠；有 JS 互動則 `npm run type-check` 與 `npm run lint` 須通過，並補 `tests/e2e/` 測試（含 `examples.spec.ts` 的 `PART_ROOT` / `ROOT_PARTS` / `PROBES`）；確認 dark / light 兩模式與 forced colors；`npm run api:snapshot` 更新公開介面快照

## 修改既有元件

- 改 class 名 → 同步 `src/components/meta/`（`npm run meta:build`）、元件規格、docs 範例；屬於公開介面變更（見 `API.md`）
- 改 `data-*` → 同步 `src/scripts/data-attrs.json`、`src/components/meta/`（`npm run meta:build`）
- 改元件模板 / props → 改 `src/components/spec/`（不要直接改 `src/components/ui/*.astro` 或 Blade 產物）
- 改視覺設計 → 確認 dark / light 兩模式皆正確

## 程式碼規範

- **CSS class** 一律 `cu-` 前綴；變體 `cu-{component}-{variant}`、尺寸 `cu-{component}-{size}`
- **互動 JS** 為 ESM 模組（`src/scripts/`），由 `scripts/build-js.mjs` 以 esbuild 打包成 UMD 與 ESM（`dist/esm/`）；元件以 `defineComponent()` 定義、由 `core/component.js` 統一初始化與追蹤，document 級監聽一律透過 `ctx.on()`（勿自行 `document.addEventListener`）；語法以瀏覽器支援基準 Baseline 2024 為準（`const` / `let`、ES2022），打包 target 見 `BROWSER_TARGETS`
- **互動 JS 型別與 lint** `tsconfig.scripts.json` 以 `checkJs` 檢查 `src/scripts/`（非 strict，`lib` 為 `es2022` + DOM）：DOM 查詢結果用 JSDoc 轉型（`/** @type {HTMLInputElement} */ (el.querySelector(...))`），`forEach` 回呼參數用行內 `/** @type {HTMLElement} */` 註記，`e.target` 先轉 `Element` 再 `.closest()`；元素 expando 屬性（`_cuInstances`、`_cuTrigger` 等）宣告在 `src/scripts/globals.d.ts`，不要為此修改對外公開的 `cubby-ui.d.ts`；`@ts-ignore` / `@ts-expect-error` 非必要不用，用了須附理由。ESLint（`eslint.config.js`）只啟用正確性規則與 `no-var` / `prefer-const`，不加排版規則；排版由 Prettier 處理（`npm run format`）
- **站內連結** 文檔站部署在 GitHub Pages 子路徑（`/cubby-ui/`），`.astro` 內不可寫死 `href="/..."`：文檔頁用 `localizePath(path, locale)`，範例頁、favicon、表單 `action` 等其他根路徑用 `src/utils/paths.ts` 的 `withBase()`；與導航資料比對目前頁面前先 `stripBase(Astro.url.pathname)`。靜態資源放 `public/`
- **動畫** transition 用具體屬性（`transition-colors` 等）+ 明確 `duration-*`，禁止 `transition-all`
- **色彩** 避免硬編碼 HSL，半透明用 `color-mix`；中性色 tint 向品牌 hue，不用純 `#fff` / `#000`
- **焦點環** 導航/觸發器用 `focus-visible:ring-1 ring-ring/30`，控制元件用 `ring-2 ring-ring/40 ring-offset-2`，close 按鈕用 `ring-1 ring-ring/40`

## 版本與 CHANGELOG（Changesets）

`CHANGELOG.md` 與版本號由 [Changesets](https://github.com/changesets/changesets) 產生，**不要直接編輯 `CHANGELOG.md`**。

- 每個使用者可感知的變更（新元件、新屬性 / 事件、行為改變、bug 修正）附一個 changeset，與程式碼放在同一個 commit：`npm run changeset`，或直接新增 `.changeset/<名稱>.md`（格式見 `.changeset/README.md`）。文件、測試、CI 等內部變更不需要
- 遞增類型（1.0 之前）：新功能與行為改變 `minor`、bug 修正 `patch`；破壞性變更用 `minor` 並在說明開頭標註 **破壞性變更**
- 公開介面的改名 / 移除先保留舊名稱至少一個 minor 並標註 **棄用**，之後才移除並標註 **破壞性變更**（政策見 `API.md`）
- 發版：合併到 `main` 且 CI 通過後，`.github/workflows/release.yml` 以 Changesets 開「Version Packages」PR（更新版本、寫入 `CHANGELOG.md`、刪除已消耗的 changeset）；合併該 PR 後自動發布到 npm（repo secret `NPM_TOKEN`）、建立 tag 與 GitHub Release，並附上 `npm pack` 的 tarball

## Commit 規範

- 訊息使用繁體中文，格式 `type: 描述`（type 用 `feat` / `fix` / `improve` / `chore` / `refactor`）
- 中文與英文／數字之間加一個半形空白
- 不要加 `Co-Authored-By` 標記

## 授權

貢獻即表示你同意以專案的 MIT 授權釋出你的程式碼。
