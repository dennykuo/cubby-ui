# 目錄結構

> 只列目錄與關鍵檔案。元件清單以 `src/data/component-nav.ts`（README 元件分類表由它產生）為準，各元件的 props 與說明在元件規格（`src/components/spec/`）與 `src/components/meta/`，不在這裡逐一列出，以免與實際檔案脫節。

```
src/
├── scripts/                      — 互動元件 JS（esbuild 打包成 dist/core/cubby-ui.js 與 dist/esm/）
│   ├── index.js                  — 入口：register(...components)、init / destroy / refresh / observe / get、自動初始化（data-cu-observe）
│   ├── core/
│   │   ├── component.js          — defineComponent()、register()、實例生命週期、ctx.on（document 級 handler 延遲註冊）/ ctx.emit、observe()
│   │   ├── public.js             — cubby-ui/esm/core 的公開匯出（其餘 core 模組為內部實作）
│   │   ├── floating.js           — createFloating() / positionFloating()：top layer（popover="manual"）+ 翻轉 / 位移定位
│   │   ├── menu.js               — APG 選單鍵盤（Dropdown / Menubar / Context Menu 共用）
│   │   ├── overlay.js            — defineOverlay()：Dialog / Drawer / Alert Dialog 共用的 <dialog> 邏輯
│   │   ├── clipboard.js          — Copy Button / Code Block 共用：寫入剪貼簿（execCommand 後備）、aria-live 播報、複製狀態
│   │   └── utils.js              — genId、navigateItems、focusWithinOrLost、createDebouncer、Combobox ARIA helper 等
│   ├── components/               — 每元件一個模組（defineComponent 定義）；index.js 為依初始化順序排列的 components 陣列
│   ├── data-attrs.json           — data-cu-* 屬性清單（單一來源）→ meta:build 產生 data-attrs.js 與 d.ts 的 DATA_ATTRS
│   ├── data-attrs.js             — 產生檔（不要手改）
│   ├── cubby-ui.d.ts             — 公開型別（原樣複製到 dist/core/；DATA_ATTRS 區段由 meta:build 產生）
│   ├── types/                    — ESM 進入點的型別（esm-core.d.ts、esm-component.d.ts，複製到 dist/esm/）
│   ├── globals.d.ts              — 型別檢查專用的 global augmentation（_cuInstances 等 expando；不進 dist/）
│   └── playground.js             — Playground 頁面客戶端邏輯（文檔站專用）
├── spec/                         — 元件規格系統：runtime（寫規格用的 helper）、ir、emit-astro / emit-blade / emit-shared、samples（parity 取樣）、entry
├── components/
│   ├── spec/                     — 元件規格（*.spec.tsx、simple.ts；index.ts 匯出全部）— Astro 與 Blade 的單一來源
│   ├── meta/                     — 元件文件元資料：<slug>.md（JSON frontmatter = components.json 條目、本文 = llms.txt 段落）、_components.json、_llms.md
│   ├── ui/                       — 由規格產生的 Astro 元件（文檔站使用，不要手改；npm run spec:build）
│   ├── sidebar/                  — 文檔站側邊欄（Sidebar / SidebarSection / SidebarGroup / SidebarLink，dog-fooding cu-sidebar-*）
│   ├── Header.astro、MobileNav.astro、DocsSearch.astro（Command Palette dog-fooding，⌘K / Ctrl+K）
│   ├── ComponentPreview.astro    — 元件展示框（iframe 隔離預覽 + 裝置寬度切換 + code 摺疊 / 複製）
│   └── PrevNextNav.astro、SectionHeading.astro
├── data/component-nav.ts         — 導航資料（Sidebar + PrevNext 共用，元件清單的單一來源）
├── i18n/                         — index.ts（Locale、路徑函式、useTranslations）、ui.ts（共用 UI 文字）、pages/（核心頁與 pages/components/ 每元件一檔）
├── layouts/Layout.astro          — 主版面（Header + Sidebar；wide prop；description → meta / Open Graph / canonical）
├── pages/                        — 文檔頁（components/、examples/、核心頁、robots.txt.ts）；zh-tw/ 為自動產生（gitignore）
├── utils/                        — paths.ts（withBase / stripBase）、seo.ts（toPlainText / absoluteUrl）
├── styles/
│   ├── theme.css                 — 設計 token（@theme static + .dark 覆寫）、全域焦點預設
│   ├── motion.css                — prefers-reduced-motion 全域降低動畫、跨分類共用的 keyframes（進 base.css）
│   ├── components.css            — @layer components 包裝 + 依分類 @import components/*.css
│   ├── components/               — 每元件一個 CSS 檔
│   ├── lib.css                   — 套件 CSS 入口（tailwindcss source(none) + theme + motion + components）
│   ├── tailwind.css              — 給使用者 Tailwind 專案的原始碼入口（dist/tailwind/）
│   └── global.css                — 文檔站入口
└── types.ts                      — 規格與文件共用的型別別名（FeedbackVariant 等）

scripts/
├── build-css.mjs                 — 完整 CSS、分類 CSS 包、Tailwind 入口；color-mix fallback 展開、lightningcss
├── build-js.mjs                  — UMD + ESM 打包（BROWSER_TARGETS 為瀏覽器支援基準）
├── spec/                         — load.mjs（以 esbuild 載入規格）、build.mjs（產生 / 檢查 ui/*.astro、輸出 Blade）、parity.mjs（Astro ↔ Blade 比對）
├── meta/build.mjs                — 產生 components.json、llms.txt、README 元件分類表、DATA_ATTRS
├── blade/                        — generate-ai-docs.cjs（Laravel AI 文件）、test-blade-syntax.cjs + render-smoke.cjs（test:blade）
├── api-snapshot.mjs              — 公開介面快照（api:snapshot / api:check）
├── check-component-sync.cjs      — check:sync
├── check-links.mjs               — check:links
└── generate-i18n-routes.js       — 複製頁面到 src/pages/zh-tw/

tests/
├── e2e/                          — Playwright spec + fixtures/（靜態 HTML，只載入 dist/ 產物）、helpers.ts、example-sources.ts
├── blade-render/                 — illuminate/view 測試環境：bootstrap.php（bootBlade）、render.php（smoke）、render-cases.php（parity）、composer.lock
└── types/                        — 以使用者角度型別檢查 dist/ 的型別（test:types）

stubs/laravel/                    — CubbyUiServiceProvider.php、README.md（複製到 dist/laravel/）
agent-guide/                      — 給 AI agent / 貢獻者的詳細規範（CLAUDE.md 為索引）
references/                       — PLAN-4.md（改版計畫與紀錄）、archive/（已結案的框架計畫）
.changeset/                       — 待發布的變更說明（CHANGELOG.md 由它產生）
api-snapshot.json、API.md          — 公開介面快照與契約
components.json、llms.txt         — 產生檔（來源 src/components/meta/）
```
