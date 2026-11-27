# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Cubby UI 是一個框架無關的 UI 元件庫，風格類似 shadcn/ui，使用純 HTML + Tailwind CSS 構建。元件設計為可直接複製貼上使用，不依賴 React、Vue 或任何前端框架。

示範文檔站點使用 Astro 構建。

## Commands

- `npm run dev` — 啟動 Astro 開發伺服器（i18n 路由由 Vite plugin 自動同步）
- `npm run build` — 建置 NPM 套件至 `dist/`（CSS + JS；JS 由 `scripts/build-js.mjs` 以 esbuild 將 `src/scripts/` ESM 模組打包成 UMD）
- `npm run build:js` — 只重新打包 `dist/core/cubby-ui.js`
- `npm run build:blade` — 將 Astro 元件轉換為 Laravel Blade 匿名元件，輸出至 `dist/laravel/components/cu/`（支援 `--dry-run` 預覽不寫入、`--verbose` 詳細輸出）
- `npm run build:all` — 一次建置全部（`build` + `build:blade`），也作為 `prepare` script 在 git URL 安裝時自動執行
- `npm run build:docs` — 建置文檔站點至 `docs/`（自動先執行 `i18n:routes`）。可設 `BASE_PATH`（如 `/cubby-ui`）與 `SITE_URL`（如 `https://dennykuo.github.io`）環境變數指定部署子路徑與網域，未設定時為根目錄；有 `SITE_URL` 時才產生 sitemap 與 canonical 絕對網址
- `npm run check:links` — 掃描 `docs/` 所有頁面的 `href` / `src` / `action`，確認站內根路徑連結都帶 base、目標檔案存在（`BASE_PATH` 需與建置時相同；略過 `<template>` 預覽片段與 `<pre>` / `<code>`）
- `npm run preview` — 預覽建置結果
- `npm run test:blade` — 對 `dist/laravel/` 下所有 `.blade.php` 做回歸檢查：(1) 已知壞 pattern（`,,`、空陣列元素、殘留 JSX 屬性 `attr={…}`、內容中的 `{expr}` / `{a || b}` / `{cond && <tag>}`、未轉譯的 Astro 元件或動態 tag `<Calendar />` / `<Tag>`、`'$light'` 這類 `'$` 開頭的字串、同一開頭標籤重複輸出 class（`@class(` / 靜態 `class="…"` 搭配裸 `{{ $attributes }}`）、style（靜態 `style="…"` 搭配帶使用者 style 的 `$attributes`）或 attribute bag（`$attributes->class(` 搭配 `$attributes->except('class')`）、非 void 元素自閉合如 `<span … />`、多行 class 陣列只壓成一半如 `class(['a', 'b' => $c,` 換行 `])`、元件之間的 `<x-…>` 引用找不到對應的元件檔（`<x-cu::*>` 一律視為解析不到））；(2) 未宣告變數（PHP 片段引用的 `$var` 須來自 `@props` / `@php` / `@foreach`、Blade 內建變數，或以 `isset()` / `??` 防護的 named slot）；(3) 萃取 `@class` / `@props` / `@if` / `@php` / `{{ … }}` / 元件 `:attr` 綁定的 PHP 片段以 `php -l` 驗證；(4) render smoke test：`tests/blade-render/render.php` 以 `illuminate/view` 12、依文件的註冊方式（`anonymousComponentPath(…/components)`，不帶前綴）實際渲染每個元件，元件之間的引用（Date Picker 的 `<x-cu.calendar>`）寫錯時該元件會渲染失敗（warning 轉例外比照 Laravel），取樣值依 Astro `interface Props` 的型別決定（型別別名由 `src/types.ts` 解析）：預設 prop；字面量聯集（`size?: "sm" | "lg"`、`level?: 1 | 2`）的每個值與 boolean 的 true / false 各單獨渲染，同一 prop 不同值輸出相同即失敗（抓轉換時遺失的條件 class）；全部 prop 同時給非預設值（陣列 prop 如 `swatches?: string[]` 傳兩個元素，讓 `@foreach` 實際執行）。另以 `DOMDocument` 解析輸出確認使用者傳入的 `class` 與 `style` 有生效、`id` 只落在一個元素；最後以獨立的 compiler 依早期文件的註冊方式（同一路徑多帶 `'cu'` 前綴）逐一編譯每個元件，確認照舊文件註冊的專案不受影響。依賴版本鎖定於 `tests/blade-render/composer.lock`，每次執行先 `composer install`（已一致時不連網）；升級 `illuminate/view` 時在該目錄執行 `composer update` 並提交 lock（`composer.json` 以 `config.platform.php` 鎖定 8.2，確保 lock 可在 PHP 8.2+ 安裝）。(3)(4) 需 PHP，可加 `--skip-php` 略過；`--skip-render` 只略過 (4)；`--require-render` 讓 (4) 無法執行時失敗（CI 使用）
- `npm run test:e2e` — Playwright 互動元件測試（`tests/e2e/*.spec.ts`），對 `dist/core/cubby-ui.{css,js}` 出貨產物執行，fixture 為 `tests/e2e/fixtures/*.html` 靜態頁；需先 `npm run build`。另含 `docs-smoke.spec.ts`：逐頁載入 `docs/` 產出的元件頁與範例頁，檢查無未捕捉例外、無 console error、重複 `init()` / `refresh()` 安全、同源資源無 4xx / 5xx；`docs SEO` 組驗證每頁 description 專屬且為純文字、Open Graph / hreflang 標籤，建置時有 `SITE_URL`（首頁有 canonical）才驗證 canonical / sitemap / robots.txt 的絕對網址，否則改驗證不輸出這些（`docs/` 不存在時自動略過，CI 會先 `build:docs`；設 `BASE_PATH` 時只在該子路徑下伺服 `docs/`，模擬 GitHub Pages）。無法下載瀏覽器的環境可設 `PLAYWRIGHT_CHROMIUM_EXECUTABLE` 指向既有 Chromium。計時相關的測試以 `tests/e2e/helpers.ts` 的 `installPausedClock(page)` 安裝並暫停假時鐘，再用 `page.clock.runFor()` 推進（只呼叫 `clock.install()` 時時間仍以真實速度流動，「4900ms 後還在、5000ms 消失」這類邊界斷言會被真實時間吃掉，CI 或平行負載較重時偶發失敗）；頁面已開啟時呼叫後要 `page.reload()`，暫停狀態會保留。`examples.spec.ts`（範例來源由 `example-sources.ts` 萃取）把 `components.json` 的 `example`、`llms.txt` 的 HTML 範例與文檔頁 Code 範例逐一放進只載入 `dist/` 產物的頁面，靜態檢查 `data-cu-*` 屬性與結構、觸發器可鍵盤操作、無巢狀互動元素、表單類按鈕有 `type="button"`、label 有關聯，並實際操作元件；新增互動元件時在 spec 的 `PART_ROOT` / `ROOT_PARTS` / `PROBES` 補規則（只能改 JS 解決的已知限制登記於 `KNOWN_JS_LIMITATIONS`）
- `npm run test` — 依序執行 `check:sync` → `test:blade` → `test:e2e`
- `npm run check:sync` — 元件清單跨來源一致性檢查（`component-nav.ts` / 頁面 / i18n / CSS / `components.json` / `llms.txt` / README 元件分類表）；Laravel 註冊程式一致性（`README.md`、`stubs/laravel/README.md`、`stubs/laravel/CubbyUiServiceProvider.php`、`scripts/blade/generate-ai-docs.cjs`、`src/pages/laravel.astro`、`tests/blade-render/render.php` 的 `Blade::anonymousComponentPath(…)` 都只傳路徑、不帶前綴，`base_path('…cubby-ui…')` 指到 `dist/laravel/components`；來源檔搬移時回報缺漏，需同步更新腳本中的 `BLADE_REGISTRATION_SOURCES`）；並雙向比對 `src/scripts/` 各模組使用的 `data-cu-*`（含 `el.dataset.cuXxx` camelCase 存取）與 `cubby-ui.d.ts` 的 `DATA_ATTRS`
- `npm run changeset` — 新增 changeset（互動式；也可直接新增 `.changeset/*.md`，格式見 `.changeset/README.md`）。每個使用者可感知的變更都附一個 changeset，**不要直接編輯 `CHANGELOG.md`**
- `npm run version-packages` — `changeset version`：依 `.changeset/` 決定版本號、寫入 `CHANGELOG.md` 並刪除已消耗的 changeset（發版時執行）
- `npm run type-check` — `astro check`（`tsconfig.json` 已排除 `dist/`、`docs/` 與 render smoke test 的 Composer 依賴 `tests/blade-render/vendor/`）→ `type-check:scripts`
- `npm run type-check:scripts` — `tsc -p tsconfig.scripts.json`：以 `checkJs` 檢查 `src/scripts/` 的元件庫 JS（`index.js` / `core/` / `components/`；不含文檔站專用的 `playground.js`）。非 strict（未開 `strictNullChecks` / `noImplicitAny`），`lib` 為 `es2017` + DOM，誤用更新的執行期 API 會報錯
- `npm run lint` — ESLint flat config（`eslint.config.js`），範圍 `src/scripts/`（含 `playground.js`，以 `sourceType: "script"` 檢查）；只啟用 `@eslint/js` recommended 與少數正確性規則，**不含任何排版 / 風格規則**（排版交給 Prettier）
- `npm run format` / `npm run format:check` — Prettier 格式化 / 檢查（`.prettierrc.json`：`printWidth` 120，`prettier-plugin-astro` + `prettier-plugin-tailwindcss` 依 `src/styles/global.css` 排序 class）；CI 在 lint 之後跑 `format:check`。範圍與例外見「格式化（Prettier）」

## Architecture

### 技術棧

- **Astro 5** — 靜態站點生成（示範文檔站點）
- **Tailwind CSS v4** — 使用 CSS `@theme` 指令定義設計 token（非 tailwind.config.js）
- **astro-expressive-code** — 程式碼區塊語法高亮（主題：min-light, min-dark；內建複製按鈕已停用）
- **Vanilla JS** — 極少量，僅用於互動效果，使用 `data-*` 屬性管理狀態

### 部署（GitHub Pages）

`.github/workflows/deploy-docs.yml` 在 `main` 的 CI 成功後（`workflow_run`）或手動觸發時，以 `actions/configure-pages` 取得網址與子路徑，帶入 `SITE_URL` / `BASE_PATH` 執行 `build:docs` → `check:links`，再以 `upload-pages-artifact` + `deploy-pages` 發布 `docs/`。專案站網址為 `https://dennykuo.github.io/cubby-ui/`（repo Settings → Pages 的 Source 須設為 GitHub Actions）。CI（`ci.yml`）同樣以 `SITE_URL=https://dennykuo.github.io` + `BASE_PATH=/cubby-ui` 建置文檔站並跑連結檢查與 smoke test，驗證的即是部署設定。

**SEO**：`Layout.astro` 依頁面輸出 meta description、Open Graph（`og:title` / `og:description` / `og:type` / `og:site_name` / `og:locale`（`en_US` / `zh_TW`）+ `og:locale:alternate`）、`twitter:card=summary` 與 hreflang（`en` / `zh-TW` / `x-default` 指向英文版）。設定 `SITE_URL`（`astro.config.mjs` 的 `site`）時另輸出含 base 的絕對網址：`<link rel="canonical">`、`og:url`、hreflang（尾端加斜線，與 GitHub Pages 實際網址及 sitemap 一致，由 `src/utils/seo.ts` 的 `absoluteUrl()` 產生）與 `<link rel="sitemap">`；未設定時不輸出 canonical / `og:url` / sitemap，hreflang 為站內相對路徑。`@astrojs/sitemap` 只在有 `SITE_URL` 時載入，產生 `sitemap-index.xml`（含 en / zh-TW 對應，排除 `examples/**/404` 示範頁）；`src/pages/robots.txt.ts` 以 endpoint 產生 `robots.txt`（有 site 時列出 sitemap 絕對網址；i18n 路由同步只複製 `.astro`，不會產生 `/zh-tw/robots.txt`）。注意 GitHub Pages 專案站的 `robots.txt` 位於子路徑，爬蟲只認網域根目錄的 robots.txt，sitemap 實際上需透過 `<link rel="sitemap">` 或 Search Console 提交。

**站內路徑規則**：`astro.config.mjs` 的 `base` 來自 `BASE_PATH`，所有站內連結必須經過 `src/utils/paths.ts`：
- 文檔頁連結用 `localizePath(path, locale)`（已含 base）；語言切換用 `getAlternatePath()`（輸入可含 base，輸出含 base）
- 其他根路徑連結（範例頁、favicon、表單 `action`）用 `withBase("/examples/...")`；非根路徑（`#`、外部 URL）原樣回傳
- 比對目前頁面時先 `stripBase(Astro.url.pathname)` 再與導航資料（不含 base）比較；`getLocaleFromUrl()` 已內建
- 不要在 `.astro` 中寫死 `href="/..."`，CI 的 `check:links` 會失敗；靜態資源放 `public/`（目前僅 `favicon.svg`）
- 每個使用 `Layout` 的頁面都要傳 `description`：元件頁為 `<Layout … description={t.description}>`（翻譯檔頂層 `description`，即頁面副標題；含 `<code>` 等 HTML 時 Layout 以 `toPlainText()` 轉純文字），核心頁用各自翻譯檔的 `description`（首頁為 `home.ts` 的 `metaDescription`）。未傳入時退回 `ui.ts` 的 `siteDescription`，`docs-smoke.spec.ts` 的 `docs SEO` 測試會因此失敗（也會檢查各頁描述不重複）

### 國際化（i18n）

文檔站支援英文（預設）和繁體中文兩種語言。

**URL 結構**：英文無前綴（`/components/button`），繁中加 `/zh-tw/`（`/zh-tw/components/button`）。Dashboard 範例頁不翻譯。

**路由產生**：`scripts/generate-i18n-routes.js` 在 dev/build 前自動將 `src/pages/` 下的頁面複製到 `src/pages/zh-tw/`（已加入 `.gitignore`）。複製後的頁面透過 `Astro.url.pathname` 中的 `/zh-tw/` 前綴自動切換語言。

**翻譯系統**（`src/i18n/`）：
- `index.ts` — `Locale` 型別、`getLocaleFromUrl()`、`localizePath()`、`getAlternatePath()`、`useTranslations()`（路徑函式皆處理 base，見「部署」）
- `ui.ts` — 共用 UI 翻譯（Header、Sidebar、ComponentPreview 的文字）
- `pages/home.ts`、`usage.ts`、`theming.ts`、`dark-mode.ts`、`playground.ts` — 核心頁面翻譯
- `pages/components/*.ts` — 97 個元件頁面翻譯（每頁一個檔案）

**頁面 i18n 模式**：每個頁面透過 3 行程式碼取得翻譯：
```astro
import { getLocaleFromUrl, useTranslations } from "@/i18n";
import { buttonPage } from "@/i18n/pages/components/button";
const locale = getLocaleFromUrl(Astro.url);
const t = useTranslations(buttonPage, locale);
```

**翻譯慣例**：
- 元件名稱（Button、Card 等）兩語言維持英文
- 程式碼範例與 HTML 預覽不翻譯
- 含 HTML 的翻譯字串（如 `<code>` 標籤）使用 `set:html` 渲染
- 共用 UI 透過 `data-cu-i18n-*` 屬性傳遞翻譯給客戶端 JS

**語言切換器**：位於 Header 右側，英文頁面顯示「中」，中文頁面顯示「EN」，使用 `getAlternatePath()` 保留當前頁面路徑。

### 元件系統

元件有兩個層次：

1. **CSS 類別層**（`src/styles/components.css` + `src/styles/components/*.css`）— 在 `@layer components` 中定義，使用 `cu-` 前綴（Cubby）。`components.css` 僅包含 `@layer components {}` 包裝和 `@import` 語句，各元件 CSS 規則拆分至 `components/` 資料夾的獨立檔案。CSS 按領域分十個區塊：`TYPOGRAPHY`（Headings, Kbd, Paragraph, Blockquote, List, Link, Text, HR）→ `BASIC`（Aspect Ratio, Avatar, Badge, Button, Button Group, Card, Copy Button, Separator）→ `FORMS`（Checkbox, Checkbox Group, Color Picker, Date Picker, Floating Label, Input Group, Listbox, Combobox, Password Input, Pin Input, Rating, Tag Input, Toggle Group ~ Transfer List）→ `DATA DISPLAY`（Accordion, Chart, Code Block, Collapsible, Data Table, Setting Item, Sortable List, Stat, Table, Timeline, Tree View）→ `CONTENT`（Carousel, Countdown, Diff Viewer, Image Compare, Marquee）→ `FEEDBACK`（Alert, Empty State, Progress, Skeleton, Toast）→ `OVERLAY`（Alert Dialog, Command Palette, Context Menu, Dialog, Drawer, Dropdown, Hover Card, Popover, Tooltip）→ `NAVIGATION`（Breadcrumb, Menubar, Pagination, Segmented Control, Steps, Tabs）→ `LAYOUT`（Container, Filter Bar, Header, Nav, Page Header, Resizable Panels, Scroll Area, Sidebar, Toolbar）→ `AI`（Chat Bubble, Chat Input, Chat Typing）。這是元件的核心，純 HTML 專案可以只用這些 CSS 類別。共用結構透過 `listbox.css` 以逗號選擇器去重（Combobox / Multi Select 共用 7 組 class）。
2. **Astro 元件層**（`src/components/ui/`）— 包裝 CSS 類別的 `.astro` 檔案，提供 TypeScript Props 型別安全和屬性透傳。

### CSS 類別命名規則

所有元件類別使用 `cu-` 前綴（來自 `src/config.ts` 的 `TOP_CLASS`）：

- 基礎類別：`cu-{component}`（例如 `cu-button`, `cu-input`, `cu-card`, `cu-sidebar`）
- 變體類別：`cu-{component}-{variant}`（例如 `cu-button-destructive`, `cu-button-outline`）
- 尺寸類別：`cu-{component}-{size}`（例如 `cu-button-sm`, `cu-button-lg`, `cu-toggle-sm`）
- 子元件：`cu-{component}-{part}`（例如 `cu-card-header`, `cu-sidebar-content`, `cu-sidebar-item`）
- 包裝器：`cu-{component}-wrapper`（例如 `cu-checkbox-wrapper`, `cu-toggle-wrapper`, `cu-select-wrapper`）
- 狀態類別：`cu-{component}-{part}-{state}`（例如 `cu-sidebar-item-active`）
- 修飾類別：`cu-{component}-{modifier}`（例如 `cu-card-hover` opt-in hover 陰影）

### 設計系統

主題定義在 `src/styles/theme.css` 的 `@theme` 區塊中（由 `global.css` 和 `lib.css` 引入），使用 CSS 變數：

- 語意色彩：primary, secondary, destructive, success, warning, info, muted, accent
- 每個色彩有配對的 foreground 色（例如 `--color-primary` / `--color-primary-foreground`）
- 支援暗色模式（`.dark` class + `color-scheme: dark` 確保原生元素跟隨）；`theme.css` 以 `@custom-variant dark (&:where(.dark, .dark *))` 讓 `dark:` 工具類別跟隨 `.dark` class（Tailwind v4 預設依 `prefers-color-scheme`，會與色彩 token 不同步），`tests/e2e/dark-mode.spec.ts` 與 `docs-smoke.spec.ts` 的 `docs theme toggle` 驗證
- 支援 `prefers-reduced-motion` 全域降低動畫
- 文檔站工具類別：`.cu-code`（inline code 樣式，定義在 `global.css`）
- 動畫慣例：微互動 `duration-150`、狀態切換 `duration-200`；所有 `transition-*` 必須搭配明確的 `duration-*`；偏好具體 transition 屬性（`transition-colors`、`transition-shadow`、`transition-opacity`）而非 `transition-all`；Dialog/Drawer/Alert Dialog 使用 CSS `@starting-style` + `transition-behavior: allow-discrete` 實現開關動畫（統一 `0.2s ease`）
- 色彩引用：避免硬編碼 HSL 值，使用 `color-mix(in srgb, var(--color-*) N%, transparent)` 處理半透明語意色
- 陰影層次：`shadow-xs`（卡片靜態）→ `shadow-md`（浮層）→ `shadow-lg`（遮罩級 Dialog/Drawer/Toast）
- 浮層圓角統一為 `rounded-xl`（Dialog, Dropdown, Combobox, Multi Select, Popover, Hover Card）
- Alert / Toast 變體帶有 `bg-{color}/5` 極淡背景色調，增強視覺辨識度
- Card 的 hover shadow 為 opt-in（`cu-card-hover`），非預設行為
- Skeleton 提供兩種動畫：`cu-skeleton`（pulse）和 `cu-skeleton-shimmer`（掃光）；`cu-skeleton-circle` 和 `cu-skeleton-text` 提供常見形狀
- 表單 disabled 統一為 `disabled:pointer-events-none disabled:opacity-50 disabled:bg-muted disabled:text-muted-foreground`；帶有 hover border 的輸入元素（Input、Textarea、Select、Search Input、File Input、Combobox、Multi Select）額外加 `disabled:hover:border-input` 以中和 hover 效果
- Button ghost 變體帶有 `text-muted-foreground`，搭配 icon button 時預設淡色、hover 變深
- Button icon 尺寸：`cu-button-icon`（h-9 w-9）、`cu-button-icon-sm`（h-8 w-8）、`cu-button-icon-xs`（h-7 w-7）
- Card flush content：`cu-card-content-flush`（`p-0`），用於 table-in-card 等需要移除 padding 的場景；`cu-card-elevated` 提供較深陰影（`shadow-md`）
- Button solid 變體帶有 `hover:shadow-sm` 微互動，transition 包含 box-shadow
- 浮層暗色模式加強：所有浮層型元件（Dropdown、Popover、Hover Card、Menubar、Context Menu、Combobox、Multi Select、Calendar、Color Picker）帶有 `dark:shadow-lg dark:shadow-black/20`
- 表單驗證變體：Input 和 Textarea 提供 `cu-input-error` / `cu-input-success` / `cu-textarea-error` / `cu-textarea-success`
- Label 必填標記：`cu-label-required` 在後方自動加上紅色星號
- Textarea 自動高度：`cu-textarea-auto` 使用 `field-sizing: content`（漸進增強）
- Progress 支援條紋動畫：`cu-progress-bar-striped` + `cu-progress-bar-striped-animated`；漸層色彩 `cu-progress-bar-gradient`
- Badge 支援尺寸：`cu-badge-sm` / `cu-badge-lg`
- Avatar 支援狀態指示器：`cu-avatar-status` + `cu-avatar-status-online/offline/busy/away`；外環 `cu-avatar-ring`。狀態點放在 `cu-avatar` 內並跨出圓形邊緣（square 變體伸出邊框外），頭像的 `overflow-hidden` 會把它裁成一小角：含狀態點的頭像以 `:has(> .cu-avatar-status)` 改為 `overflow-visible`，圖片改以 `border-radius: inherit` 裁成頭像形狀，有圖片時 fallback 明確 `hidden`（原本靠被擠出框外再裁掉）
- Alert accent 變體：`cu-alert-accent`（醒目填色強調，全框 + 背景 tint，取代舊的左側色條）
- Tabs pills 變體：`cu-tabs-list-pills`（圓角藥丸形標籤）
- Popover 尺寸：`cu-popover-content-sm`（`w-56`）/ `cu-popover-content-lg`（`w-96`）
- Separator base class（`cu-separator`）僅含 `shrink-0 bg-border`，需明確搭配 `cu-separator-horizontal`（`h-px w-full`）或 `cu-separator-vertical`（`h-full w-px`）指定方向
- 展開收合觸發器（Accordion、Collapsible、Tree View）使用 `outline-none` 搭配輕量 `focus-visible:ring-1 focus-visible:ring-ring/30` 焦點環
- 導航互動元素（Tabs、Pagination、Nav、Breadcrumb、Menubar）使用 `outline-none` 搭配 `focus-visible:ring-1 focus-visible:ring-ring/30`
- Dialog / Drawer / Alert 的 close 按鈕使用 `focus-visible:ring-1 focus-visible:ring-ring/40`
- Chat Input send / attach 按鈕屬於主要互動元素，使用模式 A（`ring-2 ring-ring/40 ring-offset-2`）
- 焦點環全站預設（`theme.css`）：`ring-offset-*` 的間隙色在 base layer 以 `--tw-ring-offset-color: var(--color-background)` 設在每個元素上（Tailwind 預設為白色，暗色模式會多一圈白邊），元件不需再加 `ring-offset-background`，`ring-offset-{color}` 仍可覆寫；forced colors（Windows 高對比）會移除 box-shadow，`:focus-visible` 改畫 `2px solid Highlight` outline（刻意不放進 `@layer`，才能蓋過元件與工具類別的 `outline-none`）。只靠顏色表達的狀態需另加 forced colors 樣式（例如 Rating 的實心 / 空心星，其餘見下一條），`tests/e2e/focus-ring.spec.ts` 驗證
- Forced colors 狀態樣式（各元件 CSS 檔尾的 `@media (forced-colors: active)`，`tests/e2e/forced-colors.spec.ts` 以 `tests/e2e/fixtures/forced-colors.html` 的靜態狀態比對 computed style）：背景色、文字色、邊框色會被換成系統色、box-shadow 被移除，只靠這些表達的狀態要另外處理。**選取 / 高亮 / 目前項目**（Dropdown / Context Menu / Menubar 項目 hover 與鍵盤高亮、Menubar 展開的 trigger、Combobox / Multi Select / Command Palette 的 hover 與高亮項目、Tabs、Segmented Control、Toggle Group、Toolbar、Calendar 選取日、Pagination、Nav / Sidebar / Tree View 目前項目、Steps 完成步驟、Data Table 選取列、Transfer List 勾選項目）以 `Highlight` 填滿 + `HighlightText`，**必須搭配 `forced-color-adjust: none`**：否則瀏覽器在文字後方墊 Canvas 色底板（backplate），HighlightText 會被蓋掉；子元素以 `* { color: inherit; border-color: currentColor; background-color: transparent }` 一併改色（快捷鍵、徽章、Kbd）。選擇器寫在檔尾並用雙 class（`.cu-tabs-trigger.cu-tabs-trigger-active`）或與原規則相同的 specificity，才能蓋過 pills / outline 變體與 `hover:` 的底色。**其他狀態改用形狀**：Combobox / Multi Select 已選取為文字色內框（`outline-offset: -2px`，同時高亮時內縮到 `-4px`）、Calendar 今天加外框、Steps 目前步驟外加 outline、Card selectable 選取為 Highlight 邊框 + outline、Carousel / Tour 圓點空心 / 實心、Dropzone 拖曳中改實線 Highlight 邊框、Toggle thumb 用 `CanvasText` 且開啟時軌道填 Highlight、Progress 軌道加 outline + 進度條填 Highlight（SVG stroke 不會被強制換色，環形進度條也改系統色）、Range 軌道 `GrayText` + thumb 填 Highlight、Radio 選取外圈 Highlight、Rating radio 寫法（`cu-rating-label` 包住 `cu-rating-input`）與 JS 模式同為實心 Highlight / 空心 `CanvasText`（只把 `.cu-rating` 的 `--cu-rating-color*` 變數換成系統色，實心 / 空心依狀態規則設定的 `--cu-rating-star-fill`）；非本月日期與未到的步驟用 `GrayText`。Underline Tabs 未選取 tab 的透明底線會被換成文字色（每個 tab 都像被選取），改設 `Canvas`。沒有邊框的 Button 變體加 `border: 1px solid currentColor`（link 變體除外，`<a>` 按鈕為 LinkText）；同樣只靠底色呈現範圍的 Chat 氣泡 / 送出鈕 / Typing、Speed Dial 主按鈕、Tag Input 標籤與 Tooltip 氣泡也加外框（Tooltip 箭頭由透明框線組成，會變成實心方塊，改為隱藏），Chat Typing 圓點改用 `CanvasText`，Spinner 以 `forced-color-adjust: none` 自選 `CanvasText` 並保留透明缺口（交給瀏覽器時四邊框線同色，看不出旋轉）。焦點環畫在兄弟 / 外層元素上的 sr-only input（Toggle、Segmented Control radio 模式、Dropzone、Rating radio 模式）：全站 `:focus-visible` outline 落在看不見的 input 上，代理元素另加 `outline: 2px solid Highlight`。Data Table 選取列的填色畫在儲存格（`> *`）上：`table.css` 較後載入，列的 hover / 斑馬紋底色會蓋過 `<tr>` 上同等 specificity 的規則；選取列與 Transfer List 勾選項目內的核取方塊另外覆寫（`.cu-checkbox:checked` 的 specificity 較高），外框與勾勾改用 HighlightText。**以背景色畫的線**（Separator、HR、Dropdown / Menubar / Command Palette / Sidebar / Toolbar 分隔線、Sidebar 群組標題裝飾線、Timeline 連接線、Resizable 握把（hover / 拖曳中為 Highlight））改用與邊框相同的 `CanvasText`。**只靠色相的設計**：Avatar 狀態點以 `forced-color-adjust: none` + 漸層改成形狀（online 實心、offline 空心、busy 實心加橫槓、away 左半實心，另加 Canvas 外圈取代 ring）；Badge 全部加 `currentColor` 外框並指定 `color: CanvasText`（dot 的 `::before` 以 `forced-color-adjust: none` 取 currentColor，不指定會繼承到未強制的作者色），實心變體反白（`CanvasText` 底、`Canvas` 字）保留與 soft / secondary / outline 的強弱層級；Alert / Toast / Notification 的 SVG 圖示以 `color: inherit !important` 跟隨文字色（作者以 `text-*` 指定的 SVG 色相不會被強制換色，`!important` 才蓋得過 utilities layer 的工具類別），Alert accent 外框改 2px，Notification 未讀圓點改用 `CanvasText`。語意色相（成功 / 警告 / 錯誤）本身無法在 forced colors 保留，需由文字或圖示表達（`llms.txt` / `components.json` 已註明）。**資料色例外保留**：Chart 的 `<canvas>` 像素與內嵌 SVG 系列不受 forced colors 影響，`cu-chart-swatch` 以 `forced-color-adjust: none` 保留同一個系列色並加 `CanvasText` 外框（線條色塊除外），圖例才對得上系列；格線 / 軸線 / 軸標籤（SVG，不會被強制換色）改用 `GrayText` / `CanvasText`。Color Picker 的飽和度面板 / 色相條 / 預覽 / 色塊與整個 Image Compare 同樣以 `forced-color-adjust: none` 保留作者色彩（顏色即內容，背景圖漸層被移除後會整個消失）。**載入佔位**：Skeleton 與 Chart 載入長條改用 `GrayText` 填色（pulse 為 opacity 動畫照常運作），shimmer 以 `forced-color-adjust: none` 保留系統色漸層（auto 下 `color-mix()` 的結果會被換成 Canvas，只有純系統色關鍵字會保留）。**Avatar 外框**：fallback 加 `CanvasText` 外框保留圓形，group 重疊頭像間的 ring 與 `cu-avatar-ring`（皆為 box-shadow）改用 outline（group 為 `Canvas` 縫隙、ring 為 `CanvasText` + offset 2px）。fixture 截圖比對要加 `animations: "disabled"`，否則 Skeleton 動畫影格不同會誤判差異；頁面載入後才切換 forced colors（`emulateMedia`）或元件狀態、接著讀 computed style 的測試，先呼叫 `tests/e2e/helpers.ts` 的 `disableTransitions(page)`，否則會讀到 `transition: color` 過渡中的值（兩個狀態可能剛好同色，只在 CI 較慢時失敗）
- Code Block 刻意使用硬編碼 `zinc-*` 色彩（非設計 token），因為程式碼區塊需要始終維持深色背景以確保語法高亮可讀性，與主題色彩解耦；複製狀態同理使用固定色階：成功（`data-cu-copied`）`green-400`、失敗（`data-cu-copy-failed`）`red-400`（light 變體 `green-800` / `red-700`），暗色頁面的 success / destructive token 在 zinc 深色區塊上對比不足；按鈕的 hover 樣式以 `:not([data-cu-copied], [data-cu-copy-failed])` 排除狀態中的按鈕，點擊後滑鼠停在按鈕上時狀態色才不會被蓋過
- Pin Input 預設 `h-10 w-10`（非標準表單 `h-9`），因為正方形格子需要較大尺寸以確保可讀性與點擊面積
- Textarea 使用 `py-2`（非標準表單 `py-1`），因為多行輸入需要額外垂直間距以提升閱讀體驗
- Chat 系列元件（Chat Input、Chat Message、Chat Typing）使用 `rounded-2xl`（非標準浮層 `rounded-xl`），遵循 chat UI 慣例（iMessage/WhatsApp 氣泡感）
- Card 支援水平佈局：`cu-card-horizontal`（flex-row）+ `cu-card-horizontal-img`（w-48 側圖）；頂部圖片 `cu-card-img-top`（負邊距貼合邊框圓角）；可選取 `cu-card-selectable`（`:has(input:checked)` CSS-only 選取）
- Avatar 方形變體：`cu-avatar-square`（`rounded-lg`）
- Badge 脈衝動畫：`cu-badge-dot-animated`（在 `cu-badge-dot` 基礎上加入 pulse 動畫）
- Toast action 按鈕：`cu-toast-action`（容器）+ `cu-toast-action-btn`（按鈕樣式）
- Timeline 交錯排列：`cu-timeline-alternating`（置中軸線，`:nth-child(odd/even)` 左右交替）；水平排列：`cu-timeline-horizontal`（flex 橫向）
- Timeline dot 色彩背景使用 `color-mix(in srgb, var(--color-*) 12%, var(--color-background))` 產生不透明實色，避免直線透過圓圈顯示
- Timeline alternating/horizontal dot 使用 `translate` 置中對齊線條（alternating: `left-0 -translate-x-1/2` / `right-0 translate-x-1/2`；horizontal: `left-1/2 -translate-x-1/2 top-0`）
- Progress 多段：`cu-progress-multi`（flex 容器，多個 `cu-progress-bar` 彩色段落）；環形 `cu-progress-circular`（SVG-based，`stroke-dasharray/dashoffset` 控制填充）
- Input 可清除：`cu-input-clearable` + `cu-input-clear`（清除按鈕，JS 控制顯隱）
- Alert 可展開：`cu-alert-expandable-content`（`grid-template-rows: 0fr/1fr` 動畫）+ `cu-alert-expand-trigger`
- Tabs 徽章：`cu-tabs-trigger-badge`；可關閉：`cu-tabs-trigger-close`（JS 移除 tab）；可捲動：`cu-tabs-list-scrollable` + `cu-tabs-scroll-btn`（JS 捲動控制）
- Data Table 展開列：`cu-data-table-expand-trigger` + `cu-data-table-expanded-row` + `cu-data-table-expanded-content`
- Dialog 可捲動：`cu-dialog-body`（`max-height: 85vh`）+ `cu-dialog-scroll`（`overflow-y-auto`）
- Breadcrumb 摺疊省略：`cu-breadcrumb-ellipsis`（可點擊，搭配 Dropdown 展開隱藏項目）
- Skeleton 模板：Table Skeleton / List Skeleton（組合現有 `cu-skeleton-*` class）
- Empty State 場景模板：No Permission / Maintenance / Search No Results
- 圖表色盤：`--color-chart-1` ~ `--color-chart-5`（`theme.css`，`.dark` 另有一組），類別色依固定順序指派，已以亮度帶、色覺辨識差異與對卡片 3:1 對比驗證；`cu-chart-color-N` 設定 `currentColor` 供圖例色塊與 SVG `fill` / `stroke="currentColor"` 共用
- Chart 只提供包裝樣式（`cu-chart` 卡片、header / body / canvas / legend / tooltip / empty / loading），不內建繪圖 JS；`cu-chart-canvas` 為 `relative` + 明確高度，符合 Chart.js `maintainAspectRatio: false`；文檔頁預覽以內嵌 SVG 示範，Chart.js 整合僅以程式碼呈現
- Copy Button：`data-cu-copy` / `data-cu-copy-target` 由 document 級 delegated click 處理（`registry.copyClickHandler`，`destroy()` 移除）；狀態屬性 `data-cu-copied` / `data-cu-copy-failed` 以 CSS 切換 `cu-copy-button-icon` / `cu-copy-button-check`；訊息經共用 `[data-cu-copy-live]` aria-live 區域播報；Clipboard API 失敗時退回 `execCommand('copy')`。寫入、播報與狀態設定 / 還原抽在 `core/clipboard.js`，Code Block（`data-cu-code-block-copy`）共用同一套：相同狀態屬性與 live region，訊息由根元素的 `data-cu-code-block-success-text` / `data-cu-code-block-error-text` 設定，事件為 `cu:code-block:copy` / `cu:code-block:error`

### NPM 套件打包

執行 `npm run build` 後產生：

```
dist/
├── core/                 # 框架無關的核心檔案
│   ├── cubby-ui.css      # 預編譯 CSS（@apply 已展開，不需 Tailwind，使用 source(none) 排除 utility）
│   ├── cubby-ui.min.css  # 壓縮版
│   ├── cubby-ui.js       # 互動元件 JS（UMD，支援 CommonJS / AMD / browser global）
│   ├── cubby-ui.min.js   # 壓縮版
│   ├── cubby-ui.min.js.map # Source map（方便除錯）
│   └── cubby-ui.d.ts     # TypeScript 型別定義（CubbyUI API）
└── components.json       # 元件 manifest（跨框架共用）
```

執行 `npm run build:blade` 後產生：

```
dist/
└── laravel/
    ├── CubbyUiServiceProvider.php   # 可選 ServiceProvider（從 node_modules 載入 Blade 元件）
    ├── README.md                    # Laravel 專用設定指南
    └── components/
        └── cu/
            ├── button.blade.php     # 獨立元件
            ├── card/
            │   ├── index.blade.php  # 主元件（Card）
            │   ├── header.blade.php # 子元件（CardHeader）
            │   ├── title.blade.php  # 子元件（CardTitle）
            │   └── ...
            ├── ...
            ├── README.md            # AI 友善文件（Blade 語法範例、props、組合模式）
            └── components.json      # 結構化元件清單（tag、props、children、dataAttributes）
```

轉換器腳本位於 `scripts/generate-blade-components.cjs`，搭配 `scripts/blade/parser.cjs`（解析 Astro frontmatter + Props）、`scripts/blade/transformers.cjs`（轉換 template 語法）、`scripts/blade/class-resolver.cjs`（`class:list` → `@class` / `$attributes->class()`）、`scripts/blade/js-expr.cjs`（JS 表達式子集 → PHP：`?:`、`??`、`||`→`?:`、比較、template literal、`Math.min/max`、`.toLowerCase()` 等）和 `scripts/blade/generate-ai-docs.cjs`（生成 AI 友善文件）。template 引用的 frontmatter `const` 若可靜態求值（如 `` `${TOP_CLASS}-carousel` ``）會直接內聯，否則（依賴 prop，如 `role ?? variant ?? "assistant"`）於 `@props` 後輸出 `@php` 指派；引入的同層 Astro 元件（如 DatePicker 內的 `<Calendar />`）轉為 `<x-cu.*>` 並以 `:prop` 綁定；這類引用只在文件的註冊方式（`Blade::anonymousComponentPath(base_path('node_modules/cubby-ui/dist/laravel/components'))`，不帶前綴）下解析，`view:cache` 會編譯每個元件，使用端註冊到 `components/cu` 並寫 `<x-cu::*>` 時會在 Date Picker 失敗，因此套件不支援 `<x-cu::*>`（`test:blade` 檢查每個元件引用都對應到存在的元件檔）。使用者屬性：`class:list` 與 `{...rest}` 在同一開頭標籤時（中間可夾其他屬性）合併為單一 `{{ $attributes->class([...]) }}`（輸出在 `{...rest}` 的位置）；含 `className` 的 `class:list` 在 wrapper、`{...rest}` 落在自帶 class 的內層元素時（如 Select 的 `<div>` 與 `<select class="cu-select">`），wrapper 用 `$attributes->only('class')->class([...])`、內層用 `$attributes->except('class')`，與 Astro 中 class 落在 wrapper 的行為一致。元件自身的 `style`（如 Marquee 的 `--cu-marquee-duration`）以 `$attributes->merge(['style' => …])` 與使用者的 style 合併為單一屬性；非 void 元素的自閉合標籤（如 Spinner 的 `<span … />`）展開為 `<span …></span>`，void 與 SVG 元素維持自閉合。無法轉換的表達式（`.map()`、陣列 / 物件字面量、`class:list` 中無法解析的項目等）會讓該元件轉換失敗（不會靜默略過），此時改用手動 override：放在 `scripts/blade/overrides/*.blade.php`，會跳過自動轉換直接使用（目前：calendar、code-block、color-picker、header-mobile-nav、heading、pin-input、rating、resizable-panel）。支援 `--dry-run`（預覽轉換結果，不寫入檔案）和 `--verbose`（印出每個檔案的轉換路徑及完整 Blade 內容）。建置時自動生成 `README.md`（敘述式 Blade 使用文件）和 `components.json`（結構化 metadata），供 AI Agent 在 Laravel 專案中理解和使用元件。

互動元件 JS 原始碼為 ESM 模組：入口 `src/scripts/index.js`（`init` / `destroy` / `refresh` 與自動初始化）、`src/scripts/core/`（`registry.js` 共享追蹤狀態、`utils.js` 通用 helper、`document-listeners.js` document 級 delegated handler、`overlay.js` Dialog / Drawer / Alert Dialog 共用邏輯、`clipboard.js` Copy Button / Code Block 共用的剪貼簿寫入與複製狀態）、`src/scripts/components/*.js`（每元件一個模組，匯出 `setupXxx()`）。`scripts/build-js.mjs` 以 esbuild 打包成 `dist/core/cubby-ui.js`，並用 banner / footer 包上 UMD wrapper（支援 `require()`、AMD `define()`、`window.CubbyUI`）；文檔站的 `Layout.astro` / `ComponentPreview.astro` 以 `?url` 載入該產物，`astro.config.mjs` 的 `cubbyUiJsBundle` Vite plugin 於 dev / build 前先打包並在 dev 監看 `src/scripts/` 自動重建。包含 39 個元件：Tabs（含 closable / scrollable）、Dropdown、Dialog、Drawer、Alert Dialog、Toast（含 promise API）、Popover、Menubar、Combobox、Multi Select、Number Input、Dropzone、Transfer List、Mobile Nav、Password Input、Segmented Control、Pin Input、Checkbox Group、Code Block、Copy Button、Carousel、Context Menu、Resizable Panels、Command Palette、Date Picker（含 Calendar）、Color Picker、Toggle Group、Rating、Tag Input、Sortable List、Countdown、Image Compare、Speed Dial、Back to Top、Kanban、Tour、Input Clearable、Alert Expandable、Data Table Expandable。Document 級事件監聽器使用 delegated pattern（click / keydown / contextmenu / scroll），避免每個元件實例各自註冊（Context Menu、Date Picker 等透過 tracking array 共用單一 handler，`destroy()` 時統一移除）。Toast 內容使用 DOM API（`textContent` / `createElement`）建立，避免 innerHTML XSS 風險。Toast 自動消失時間預設 5000ms，可透過 `data-cu-toast-duration` 自訂。Toast 堆疊上限預設 5 則，可透過 `data-cu-toast-max` 自訂，超出時自動移除最舊通知。Combobox / Multi Select 搜尋預設即時過濾，可在根元素加 `data-cu-combobox-debounce` / `data-cu-multi-select-debounce`（毫秒）延遲過濾（清空查詢、方向鍵與 Enter 會立即套用待執行的過濾），實際套用的查詢改變時觸發 `cu:combobox:search` / `cu:multiselect:search`（`{ query }`）供串接遠端搜尋（Combobox 以 MutationObserver 監看清單子節點，初始化後替換的項目自動補 `role="option"` 並更新空狀態，文檔頁「Remote Search」為範例）；計時器由 `core/utils.js` 的 `createDebouncer()` 管理，`destroy()` / `refresh()` 會取消。

ARIA 無障礙支援：
- **Tabs** — `role="tablist/tab/tabpanel"`、`aria-selected`、`aria-controls` / `aria-labelledby` 雙向連結；APG 自動啟用：roving tabindex 只留選取中的 tab 為 Tab 停駐點，方向鍵移動並選取（頭尾循環、RTL 左右對調，清單以 column 排版時改用上 / 下，`aria-orientation` 依當下版面設定）、Home / End 第一個 / 最後一個，跳過 `disabled` / `aria-disabled` 的 tab；可關閉 tab 的 `[data-cu-tabs-close]` 為純滑鼠目標（JS 設 `aria-hidden`、移除 `role` / `tabindex`，tab 的子元素對輔助技術為 presentational，不可放可聚焦按鈕），鍵盤以 Delete / Backspace 關閉聚焦中的 tab（trigger 帶 `aria-keyshortcuts="Delete"`），焦點與選取移到後一個（無則前一個）tab
- **Dropdown** — `aria-haspopup="menu"`、`aria-expanded`、`role="menu"` / `role="menuitem"`
- **Combobox / Multi Select** — `aria-haspopup="listbox"`、`aria-expanded`、`role="listbox"` / `role="option"`、`aria-selected`；APG combobox：搜尋框 `role="combobox"` + `aria-controls` / `aria-autocomplete="list"` / `aria-expanded="true"`，以 `aria-activedescendant` 指向鍵盤高亮項目（option id 自動產生；篩掉或關閉時清除；由 `core/utils.js` 的 `setupComboboxAria()` / `trackActiveDescendant()` 以 MutationObserver 同步高亮 class）；沒有搜尋框時 trigger 改為 `role="combobox"`（select-only combobox，button 角色不支援 `aria-activedescendant`）；combobox 不以內容命名，trigger 沒有 `aria-label` / `aria-labelledby` / 關聯 `<label>` / `title` 時，`setupComboboxAria()` 以 placeholder 文字補 `aria-label`（Combobox 只在 value 元素仍帶 `cu-combobox-trigger-placeholder` 時採用）。Multi Select 標籤移除按鈕 `aria-label` 預設 `Remove {label}`，可用根元素的 `data-cu-multi-select-remove-text` 覆寫；標籤容器與 trigger 為 `cu-multi-select-control` 內的兄弟元素（移除按鈕不可巢狀在 trigger `<button>` 內，舊結構於初始化時自動轉換），鍵盤移除後焦點移到下一個移除按鈕或 trigger；有搜尋框時 trigger 仍是 button，標籤遮住 placeholder 後以 `aria-labelledby` 指向 placeholder 保留名稱
- **Popover** — `aria-haspopup="dialog"`、`aria-expanded`、`aria-controls`
- **Dialog / Drawer** — `aria-labelledby` + `aria-describedby` 自動連結標題與描述元素；開啟時聚焦首個可互動元素（尊重 `[autofocus]`），關閉時焦點返回觸發按鈕
- **Alert Dialog** — `role="alertdialog"` + `aria-labelledby` + `aria-describedby`
- **Number Input** — `role="spinbutton"` + `aria-valuemin` / `aria-valuemax` / `aria-valuenow`
- **Context Menu** — 容器可聚焦（無 `tabindex` 時設 `0`），Shift+F10 / ContextMenu 鍵在聚焦元素上開啟；選單 `role="menu"`（取得焦點，`aria-activedescendant` 指向 `cu-dropdown-item-highlight`）、項目 `role="menuitem"`、分隔線 `role="separator"`；↑ / ↓ / Home / End 導航、Enter / Space 執行、Esc / Tab 關閉，`closeContextMenu()` 關閉時歸還焦點（document 級 handler 共用）
- **Image Compare** — 把手 `role="slider"`（`tabindex="0"`、`aria-valuenow` 0–100、`aria-valuetext` "N%"、`aria-orientation`），方向鍵 ±1、Page Up / Down ±10、Home / End；初始位置 `data-cu-image-compare-position`
- **Color Picker** — 飽和度面板與色相條為 `role="slider"`（面板 `aria-valuenow` 為飽和度、`aria-valuetext` 同時描述亮度），方向鍵 ±1（Shift ×10）、Page Up / Down ±10、Home / End；使用者改變顏色時派發 `cu:color-picker:change`（`{ value }`）
- **Mobile Nav** — `role="dialog"` + `aria-modal="true"` + `aria-label`、trigger 使用 `aria-expanded`
- **Command Palette** — `role="dialog"` 透過 `<dialog>` 元素、內建鍵盤搜尋/篩選（方向鍵與 Tab / Shift+Tab 循環結果、Enter 選取）；APG combobox + listbox：輸入框 `role="combobox"` + `aria-controls` / `aria-autocomplete="list"` / `aria-expanded="true"` / `aria-activedescendant`（選中項目），清單 `role="listbox"`、分組 `role="group"` + `aria-labelledby`（`cu-command-group-heading`）、項目 `role="option"` + `aria-selected`。項目可為 `<a href>`（`DocsSearch.astro`），Enter 仍對選中項目 `click()` 導航；項目每次即時查詢，清單 childList 變動時以 MutationObserver 重新套用 ARIA 與篩選，已初始化的 palette 再次 `init()` / `refresh()` 時呼叫 `_cuCommandSync()`
- **Date Picker** — APG Date Picker Dialog：trigger `aria-haspopup="dialog"` / `aria-expanded` / `aria-controls`，面板為非模態 `role="dialog"`（`aria-labelledby` 月份標題）；開啟時切到並聚焦選取日（無則今天，今天不在 min / max 範圍內時為範圍內第一個可選日期）。`aria-expanded` 在 document 級 Escape / 外部點擊關閉時同步
- **Rating** — APG Rating Radio Group：根元素 `role="radiogroup"`（名稱取自作者的 `aria-label` / `aria-labelledby`，預設 `Rating`），每顆星 `role="radio"` + `aria-checked`，roving tabindex 只留一個 Tab 停駐點（選取的星，未選取時為第一顆）；方向鍵移動並選取（頭尾循環、RTL 左右對調）、Home / End 第一顆 / 最後一顆、Space / Enter 選取。星星 `aria-label` 預設 `1 star` / `N stars`，可用根元素的 `data-cu-rating-star-text`（`{value}` 模板）覆寫，星星自帶的 `aria-label` 不會被覆寫；`cu-rating-readonly` 加 `aria-readonly`（保留 Tab 停駐點）、`cu-rating-disabled` 加 `aria-disabled`（移出 Tab 順序）。選擇 radio group 而非 slider：每顆星保有各自的點擊 / 觸控目標與名稱，觸控螢幕閱讀器可逐顆瀏覽。星數即 `[data-cu-rating-star]` 的數量（`data-cu-rating-max` 已移除）。以程式設定 `data-cu-rating-value` 或切換 `cu-rating-readonly` / `cu-rating-disabled` 時，根元素上的 MutationObserver 重新同步外觀、`aria-checked`、Tab 停駐點與 `aria-readonly` / `aria-disabled`（程式設值不派發 `cu:rating:change`）；forced colors 下星星以 `forced-color-adjust: none` 自選系統色，選取為實心 `Highlight`、未選取為空心外框。不需 JS 的表單寫法（radio）：每顆星為 `<label class="cu-rating-label">` 包住 visually hidden 的 `<input type="radio" class="cu-rating-input">`（同一 `name`、各自 `aria-label`）與星星 svg，根元素 `role="radiogroup"` + `aria-label`、不加 `data-cu-rating`；選取的星與其前面的星以 `:has()` 填滿、hover 預覽，鍵盤（Tab 停在選取的星、方向鍵切換）與表單送出由原生 radio group 提供，停用為每個 radio 加 `disabled`。Astro `Rating` 與 Blade `rating`（override）傳入 `name` 時輸出這種寫法：`value` 四捨五入為預設選取的星等、`disabled` 加在每個 radio、`readonly` 不適用，`starText`（Blade `star-text`）為星星名稱模板；沒有 `required` prop（render smoke test 會把 boolean prop 單獨切換並要求輸出不同，未傳 `name` 時它不會有作用），需要必填時直接寫 HTML。兩種模式的群組 `aria-label` 都可由使用者覆寫（Astro 先取出 `aria-label` 再展開 rest，Blade 以 `$attributes->merge()`），不會輸出兩個 `aria-label`。顏色由 `.cu-rating` 的 `--cu-rating-color` / `--cu-rating-color-hover` / `--cu-rating-color-empty` 決定，forced colors 只把這三個變數換成系統色，實心 / 空心依狀態規則設定的 `--cu-rating-star-fill`；`tests/e2e/rating.spec.ts` 的「radio 寫法」組驗證
- **Calendar** — 完整鍵盤導航（方向鍵切換日期、Home/End 跳至月首/月末）；APG grid：`[data-cu-calendar-grid]` 為 `role="grid"`（`aria-labelledby` 月份標題），每週一個 `cu-calendar-week`（`role="row"`，`col-span-full` + 7 欄，版面與原本相同），日期按鈕為 `role="gridcell"`，roving tabindex 只留一個 Tab 停駐點；日期按鈕 `aria-label` 為 `Intl.DateTimeFormat` 完整日期，月份標題也以同一語系格式化（語系：`data-cu-calendar-locale`（月曆或任一祖先）→ 最近祖先 `lang` → `en-US`，不跟瀏覽器語系，與預設英文星期列一致）；星期列為靜態標記，Astro `Calendar` / `DatePicker` 與 Blade `calendar` 以 `weekdays` prop（週日起 7 個字串）在地化，選取日 `aria-selected="true"`、今天 `aria-current="date"`

公開 API：
- `CubbyUI.init()` — 初始化所有互動元件（自動在 DOMContentLoaded 執行，可重複呼叫以初始化動態新增的元素）
- `CubbyUI.destroy()` — 清除內部追蹤陣列並移除 document 級事件監聽器（配合 SPA 路由切換使用；`init()` 會重新註冊）
- `CubbyUI.refresh()` — 清理已移除元素的過時參照，並重新執行 init()（適用於動態內容更新後）
- `CubbyUI.toast.show({ title, description?, variant?, duration?, action? })` — 程式化建立 toast 通知，回傳 toast DOM 元素；`action: { label, onClick? }` 渲染 `cu-toast-action-btn`，點擊後呼叫 `onClick(event, toast)` 並關閉 toast（`onClick` 內 `event.preventDefault()` 可保留）
- `CubbyUI.toast.promise(promise, { loading, success, error })` — 顯示載入中 toast，Promise resolve 時更新為 success，reject 時更新為 error

`package.json` 的 `exports` 欄位中 `"style"` condition 非 Node.js 標準，但 Vite、Parcel 等打包工具支援。標準引入方式為 `import "cubby-ui/css"`。

### 互動 JS 型別檢查與 Lint

`src/scripts/` 的元件庫 JS 由 `tsconfig.scripts.json`（`allowJs` + `checkJs` + `noEmit`）做型別檢查，`npm run type-check` 會在 `astro check` 之後執行；ESLint 由 `eslint.config.js` 設定。CI（`ci.yml`）在型別檢查之後跑 `npm run lint`。

- **型別收斂用 JSDoc**：DOM 查詢結果預設是 `Element`，需要 `.value` / `.style` / `.hidden` 等屬性時以 `/** @type {HTMLInputElement} */ (el.querySelector(...))` 轉型；`forEach` 回呼參數用行內註記 `function (/** @type {HTMLElement} */ el) {`；`e.target` 用 `/** @type {Element} */ (e.target).closest(...)`。不要把 `var` 改成 `let` / `const`，也不要改用 ES2015+ 語法
- **expando 屬性**：元素上的自訂屬性（`_cuInit`、`_cuTrigger`、`_cuRender` 等）宣告在 `src/scripts/globals.d.ts` 的 global augmentation；新增 expando 時一併登記。**不要**為此修改 `cubby-ui.d.ts`（它是對外公開的型別定義，會原樣複製到 `dist/`）
- **DOM 屬性給字串**：`input.value`、`textContent`、`setAttribute()` 指定數字時明確 `String(n)`（執行結果相同，型別檢查要求）
- **`@ts-ignore` / `@ts-expect-error`** 只在確實必要時使用並附理由（目前沒有任何一處）
- **打包產物**：esbuild 會保留 `/** @type */` 轉型註解（其餘 JSDoc 會移除），因此 `dist/core/cubby-ui.js` 會出現這些註解；`cubby-ui.min.js` 由 terser 移除，執行行為不受影響
- **ESLint 範圍**：`@eslint/js` recommended + `array-callback-return` / `no-eval` / `no-implied-eval` / `no-promise-executor-return` / `no-self-compare` / `no-template-curly-in-string` / `no-unmodified-loop-condition` / `no-unreachable-loop`；`no-unused-vars` 允許以 `_` 前綴忽略 catch 參數（ES5 不能省略 catch binding）。`playground.js` 以 `sourceType: "script"` 檢查，`CubbyUI` 宣告為全域

### 格式化（Prettier）

- 版本鎖定（`prettier` / `prettier-plugin-astro` / `prettier-plugin-tailwindcss` 皆為 exact 版本），升級會改變輸出，需與重新格式化放在同一個 commit
- `.prettierignore` 排除：`*.md`、`llms.txt`、`.changeset/`（手寫排版）、`references/`、建置產物（`dist/`、`docs/`、`src/pages/zh-tw/`）、`package-lock.json`，以及 **`src/components/ui/`**：Blade 轉換器以 regex 解析這些 `.astro` 的 frontmatter / template，對排版敏感（例如箭頭函式本體被加上括號後，Button 的 size class 會在 Blade 輸出中遺失），改成 AST 解析前不要格式化
- 以 regex 讀原始碼的腳本不可假設引號風格：Prettier 會把 `ui.ts` / `cubby-ui.d.ts` 的單引號改為雙引號，`check-component-sync.cjs` 與 `tests/e2e/example-sources.ts` 的 regex 皆接受兩種引號
- 全專案格式化的 commit 登記在 `.git-blame-ignore-revs`；本機執行 `git config blame.ignoreRevsFile .git-blame-ignore-revs` 讓 `git blame` 略過（GitHub 介面會自動套用）

### 目錄結構

```
src/
├── scripts/
│   ├── index.js                  — 互動元件 JS 入口（init / destroy / refresh、自動初始化；esbuild 打包來源）
│   ├── core/
│   │   ├── registry.js           — 共享追蹤狀態（各元件 tracking array + document 級 handler 參照）
│   │   ├── utils.js              — genId、navigateItems、roundToStep、clampValue
│   │   ├── document-listeners.js — document 級 delegated click / keydown / contextmenu / scroll
│   │   ├── overlay.js            — Dialog / Drawer / Alert Dialog 共用的 <dialog> 邏輯
│   │   └── clipboard.js          — Copy Button / Code Block 共用：寫入剪貼簿（execCommand 後備）、aria-live 播報、複製狀態
│   ├── components/               — 每元件一個 ESM 模組（tabs.js、dropdown.js、toast.js …，匯出 setupXxx）
│   ├── cubby-ui.d.ts             — TypeScript 型別定義（打包來源，原樣複製到 dist/，對外公開）
│   ├── globals.d.ts              — 型別檢查專用的 global augmentation（`_cuInit` 等元素 expando 屬性；不進 dist/）
│   └── playground.js             — Playground 頁面客戶端邏輯（IIFE，元件 registry + 控制項 + 主題）
├── utils/
│   ├── paths.ts                  — withBase() / stripBase()：站內路徑與 Astro base（GitHub Pages 子路徑）轉換
│   └── seo.ts                    — toPlainText()（翻譯字串 HTML → meta 純文字）、absoluteUrl()（含 base 的絕對網址，補尾端斜線）
├── data/
│   └── component-nav.ts          — 共享導航資料（Sidebar + PrevNext 共用，single source of truth）
├── i18n/
│   ├── index.ts                  — Locale 型別、getLocaleFromUrl()、localizePath()、useTranslations()
│   ├── ui.ts                     — 共用 UI 翻譯（Header、Sidebar、ComponentPreview）
│   └── pages/                    — 各頁面翻譯資料
│       ├── home.ts
│       ├── usage.ts
│       ├── theming.ts
│       ├── dark-mode.ts
│       ├── playground.ts
│       └── components/           — 97 個元件頁面翻譯（每元件一個檔案）
│           ├── button.ts
│           ├── card.ts
│           └── ...
├── components/
│   ├── Header.astro              — 頂部導航列（使用 cu-header / cu-header-brand / cu-header-actions）
│   ├── ComponentPreview.astro     — 元件展示框（iframe 隔離預覽 + responsive 裝置寬度切換 + code 摺疊/複製）
│   ├── PrevNextNav.astro          — 元件頁底部 prev/next 導航（從 component-nav.ts 取得順序）
│   ├── DocsSearch.astro           — 文檔站搜尋（Command Palette dog-fooding，項目取自 component-nav.ts；由 Header 的 data-cu-command-trigger 或 ⌘K / Ctrl+K 開啟）
│   ├── sidebar/                   — 文檔站點專用側邊欄（使用 cu-sidebar-* classes）
│   │   ├── Sidebar.astro          — 側邊欄（包含導航資料與結構）
│   │   ├── SidebarSection.astro   — 第一層分類標題（使用 cu-sidebar-section-title）
│   │   ├── SidebarGroup.astro     — 第二層副標題（使用 cu-sidebar-group / cu-sidebar-group-title）
│   │   └── SidebarLink.astro      — 導航連結（使用 cu-sidebar-item / cu-sidebar-item-active）
│   └── ui/                        — 可重用 UI 元件
│       ├── Blockquote.astro        — 引用區塊
│       ├── Heading.astro           — 標題（level prop: 1–4）
│       ├── Hr.astro                — 水平分隔線
│       ├── Link.astro              — 行內連結
│       ├── List.astro              — 列表（type prop: disc / decimal）
│       ├── Paragraph.astro         — 段落（variant prop: default / lead）
│       ├── AspectRatio.astro       — 等比例容器
│       ├── Accordion*.astro       — 手風琴（Accordion, AccordionItem, AccordionTrigger, AccordionContent）
│       ├── Alert*.astro           — 警示（Alert, AlertTitle, AlertDescription）
│       ├── AlertDialog*.astro     — 阻斷對話框（AlertDialog, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter）
│       ├── Avatar*.astro          — 頭像（Avatar, AvatarImage, AvatarFallback）
│       ├── Badge.astro            — 徽章（variant prop）
│       ├── Breadcrumb*.astro      — 麵包屑（Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbCurrent）
│       ├── Button.astro           — 按鈕（variant + size + href props，href 時渲染為 <a>）
│       ├── ButtonGroup.astro      — 按鈕群組（vertical prop）
│       ├── Calendar.astro         — 日曆（鍵盤導航、日期選取）
│       ├── Card*.astro            — 卡片（Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter）
│       ├── Carousel*.astro        — 輪播（Carousel, CarouselSlide）
│       ├── Checkbox.astro         — 核取方塊（自訂勾勾）
│       ├── CheckboxGroup.astro    — 核取方塊群組
│       ├── CodeBlock.astro        — 程式碼區塊
│       ├── ColorPicker.astro      — 色彩選擇器
│       ├── CommandPalette*.astro  — 命令面板（CommandPalette, CommandPaletteEmpty, CommandPaletteGroup, CommandPaletteInput, CommandPaletteItem, CommandPaletteList, CommandPaletteSeparator, CommandPaletteShortcut）
│       ├── ContextMenu*.astro     — 右鍵選單（ContextMenu, ContextMenuContent, ContextMenuItem）
│       ├── EmptyState*.astro      — 空狀態（EmptyState, EmptyStateIcon, EmptyStateTitle, EmptyStateDescription, EmptyStateAction）
│       ├── Collapsible*.astro     — 可折疊區塊（Collapsible, CollapsibleTrigger, CollapsibleContent）
│       ├── Container.astro        — 容器（size prop）
│       ├── DatePicker.astro       — 日期選擇器
│       ├── Dialog*.astro          — 對話框（Dialog, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose）（Dialog 支援 size prop: sm / md / default / xl / full）
│       ├── Dropdown*.astro        — 下拉選單（Dropdown, DropdownContent, DropdownItem, DropdownLabel, DropdownSeparator）
│       ├── FileInput.astro        — 檔案上傳
│       ├── FilterBar*.astro       — 篩選列（FilterBar, FilterBarInner, FilterBarSearch, FilterBarFilters）
│       ├── FormGroup.astro        — 表單群組容器
│       ├── FormDescription.astro  — 表單說明文字
│       ├── FormError.astro        — 表單錯誤訊息
│       ├── Header*.astro          — 頂部列（Header, HeaderInner, HeaderBrand, HeaderNav, HeaderActions）
│       ├── HoverCard*.astro       — 懸停卡片（HoverCard, HoverCardContent）
│       ├── Input.astro            — 文字輸入框（size prop: sm / default / lg）
│       ├── InputGroup*.astro      — 輸入群組（InputGroup, InputGroupText）
│       ├── Kbd.astro              — 鍵盤快捷鍵（size prop: sm / default / lg）
│       ├── Label.astro            — 表單標籤
│       ├── Menubar*.astro         — 選單列（Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, MenubarSeparator, MenubarLabel, MenubarShortcut）
│       ├── Nav.astro              — 導航選單（vertical prop）
│       ├── NavItem.astro          — 導航項目（active prop）
│       ├── PageHeader*.astro      — 頁面標頭（PageHeader, PageHeaderContent, PageHeaderTitle, PageHeaderDescription, PageHeaderActions）
│       ├── Pagination*.astro      — 分頁（Pagination, PaginationItem, PaginationPrev, PaginationNext, PaginationEllipsis）
│       ├── PasswordInput.astro    — 密碼輸入框（顯示/隱藏切換）
│       ├── PinInput.astro         — PIN 碼輸入（多格輸入）
│       ├── Popover*.astro         — 彈出層（Popover, PopoverContent）
│       ├── Progress.astro         — 進度條（value prop）
│       ├── Radio.astro            — 單選按鈕（自訂圓點）
│       ├── Range.astro            — 滑桿
│       ├── Resizable*.astro       — 可調整大小面板（Resizable, ResizableHandle, ResizablePanel）
│       ├── ScrollArea.astro       — 自訂捲軸容器（horizontal prop）
│       ├── SearchInput.astro      — 搜尋欄（含搜尋圖示）
│       ├── Select.astro           — 下拉選擇（含裝飾箭頭）
│       ├── SegmentedControl.astro  — 分段控制（size + block props）
│       ├── SegmentedControlItem.astro — 分段控制項目
│       ├── Separator.astro        — 分隔線（orientation prop）
│       ├── SettingItem*.astro     — 設定項（SettingItem, SettingItemContent, SettingItemLabel, SettingItemDescription, SettingItemAction）
│       ├── Drawer*.astro          — 側邊面板（Drawer, DrawerHeader, DrawerTitle, DrawerDescription, DrawerContent, DrawerFooter, DrawerClose）
│       ├── Sidebar*.astro         — 側邊欄（Sidebar, SidebarHeader, SidebarContent, SidebarFooter, SidebarSection, SidebarSectionTitle, SidebarGroup, SidebarGroupTitle, SidebarItem, SidebarSeparator）
│       ├── Skeleton.astro         — 骨架屏
│       ├── Stat*.astro            — 指標卡（Stat, StatHeader, StatLabel, StatValue, StatDescription, StatTrend）
│       ├── Steps*.astro           — 步驟指示器（Steps, StepsItem, StepsSeparator）
│       ├── Tabs*.astro            — 分頁標籤（Tabs, TabsList, TabsTrigger, TabsContent）
│       ├── Textarea.astro         — 多行輸入框
│       ├── Toast*.astro            — 通知（Toast, ToastContainer, ToastTitle, ToastDescription, ToastClose）
│       ├── Toggle.astro           — 開關（純 CSS，size prop）
│       ├── ToggleGroup*.astro     — 切換群組（ToggleGroup, ToggleGroupItem）
│       ├── TagInput.astro         — 標籤輸入（互動式新增/移除標籤）
│       ├── Rating.astro           — 評分（星星評分，支援半星、唯讀；傳入 name 時輸出不需 JS 的表單 radio 寫法）
│       ├── Marquee.astro          — 跑馬燈（無限滾動內容，純 CSS）
│       ├── SortableList.astro     — 可排序列表容器
│       ├── SortableItem.astro     — 可排序列表項目（含拖曳把手）
│       ├── Timeline*.astro         — 時間軸（Timeline, TimelineItem, TimelineDot, TimelineContent, TimelineTime）
│       ├── Toolbar*.astro         — 工具列（Toolbar, ToolbarGroup, ToolbarButton, ToolbarSeparator）
│       ├── TreeView*.astro        — 樹狀結構（TreeView, TreeItem, TreeLeaf）
│       ├── ChatBubble*.astro     — 聊天氣泡（ChatBubble, ChatBubbleAvatar, ChatBubbleContent, ChatBubbleName, ChatBubbleMessage, ChatBubbleTimestamp, ChatBubbleActions, ChatBubbleAction）
│       ├── ChatInput.astro       — 聊天輸入框
│       └── ChatTyping.astro      — 打字指示器
├── config.ts                      — 全域配置（TOP_CLASS = 'cu'）
├── types.ts                       — 共用 TypeScript 型別（FeedbackVariant 等）
├── layouts/
│   └── Layout.astro               — 主布局（引入 Header + Sidebar，wide prop 移除 max-w-3xl 限制；description prop 輸出 meta description / Open Graph，有 site 時輸出 canonical 與絕對網址 hreflang）
├── pages/
│   ├── index.astro                — 首頁
│   ├── playground.astro           — Playground 互動式元件探索頁（wide layout）
│   ├── robots.txt.ts              — robots.txt endpoint（有 SITE_URL 時列出含 base 的 sitemap 網址）
│   ├── zh-tw/                     — 繁中路由（自動產生，已 gitignore）
│   └── components/                — 元件文檔頁面
│       ├── accordion.astro
│       ├── alert.astro
│       ├── alert-dialog.astro
│       ├── aspect-ratio.astro
│       ├── avatar.astro
│       ├── badge.astro
│       ├── breadcrumb.astro
│       ├── button.astro
│       ├── blockquote.astro
│       ├── button-group.astro
│       ├── card.astro
│       ├── carousel.astro
│       ├── checkbox.astro
│       ├── checkbox-group.astro
│       ├── code-block.astro
│       ├── color-picker.astro
│       ├── command-palette.astro
│       ├── context-menu.astro
│       ├── collapsible.astro
│       ├── color.astro
│       ├── combobox.astro
│       ├── container.astro
│       ├── data-table.astro
│       ├── date-picker.astro
│       ├── dialog.astro
│       ├── dropdown.astro
│       ├── empty-state.astro
│       ├── file-input.astro
│       ├── form-group.astro
│       ├── headings.astro
│       ├── header.astro
│       ├── hover-card.astro
│       ├── hr.astro
│       ├── input.astro
│       ├── input-group.astro
│       ├── kbd.astro
│       ├── label.astro
│       ├── links.astro
│       ├── lists.astro
│       ├── menubar.astro
│       ├── multi-select.astro
│       ├── number-input.astro
│       ├── dropzone.astro
│       ├── transfer-list.astro
│       ├── nav.astro
│       ├── pagination.astro
│       ├── paragraphs.astro
│       ├── password-input.astro
│       ├── pin-input.astro
│       ├── popover.astro
│       ├── progress.astro
│       ├── radio.astro
│       ├── range.astro
│       ├── resizable-panels.astro
│       ├── scroll-area.astro
│       ├── search-input.astro
│       ├── segmented-control.astro
│       ├── select.astro
│       ├── separator.astro
│       ├── drawer.astro
│       ├── sidebar.astro
│       ├── skeleton.astro
│       ├── stat-card.astro
│       ├── steps.astro
│       ├── tabs.astro
│       ├── text.astro
│       ├── textarea.astro
│       ├── timeline.astro
│       ├── toast.astro
│       ├── toggle.astro
│       ├── toggle-group.astro
│       ├── tag-input.astro
│       ├── rating.astro
│       ├── marquee.astro
│       ├── sortable-list.astro
│       ├── toolbar.astro
│       ├── tooltip.astro
│       ├── tree-view.astro
│       ├── chat-bubble.astro
│       ├── chat-input.astro
│       └── chat-typing.astro
└── styles/
    ├── global.css                 — 文檔站入口（引入 tailwindcss + theme + components + body/.cu-code 樣式）
    ├── theme.css                  — 設計 token（@theme 區塊 + .dark 暗色覆蓋）+ 全域焦點預設（ring-offset 間隙色、forced colors 焦點外框）
    ├── lib.css                    — NPM 套件建置入口（tailwindcss source(none) + theme + components）
    ├── components.css             — @layer components 包裝 + @import 各子檔案
    └── components/                — 各元件獨立 CSS 檔案
        ├── accordion.css
        ├── aspect-ratio.css
        ├── blockquote.css
        ├── alert.css
        ├── alert-dialog.css
        ├── avatar.css
        ├── badge.css
        ├── breadcrumb.css
        ├── button.css
        ├── button-group.css
        ├── card.css
        ├── carousel.css
        ├── checkbox.css
        ├── checkbox-group.css
        ├── code-block.css
        ├── color-picker.css
        ├── command-palette.css
        ├── context-menu.css
        ├── collapsible.css
        ├── combobox.css
        ├── container.css
        ├── date-picker.css
        ├── data-table.css
        ├── dialog.css
        ├── dropdown.css
        ├── empty-state.css
        ├── file-input.css
        ├── filter-bar.css
        ├── form-group.css
        ├── headings.css
        ├── header.css
        ├── hover-card.css
        ├── hr.css
        ├── input.css
        ├── input-group.css
        ├── kbd.css
        ├── label.css
        ├── link.css
        ├── list.css
        ├── listbox.css
        ├── menubar.css
        ├── multi-select.css
        ├── number-input.css
        ├── dropzone.css
        ├── transfer-list.css
        ├── nav.css
        ├── page-header.css
        ├── pagination.css
        ├── paragraph.css
        ├── password-input.css
        ├── pin-input.css
        ├── popover.css
        ├── progress.css
        ├── radio.css
        ├── range.css
        ├── resizable.css
        ├── scroll-area.css
        ├── search-input.css
        ├── segmented.css
        ├── select.css
        ├── separator.css
        ├── setting-item.css
        ├── drawer.css
        ├── sidebar.css
        ├── skeleton.css
        ├── stat.css
        ├── steps.css
        ├── table.css
        ├── tabs.css
        ├── text.css
        ├── textarea.css
        ├── timeline.css
        ├── toast.css
        ├── toggle.css
        ├── toggle-group.css
        ├── tag-input.css
        ├── rating.css
        ├── marquee.css
        ├── sortable-list.css
        ├── toolbar.css
        ├── tooltip.css
        ├── tree-view.css
        ├── chat-bubble.css
        ├── chat-input.css
        └── chat-typing.css
```

### Astro 元件模式

所有 UI 元件統一使用 `interface Props` 型別定義和 `class:list` 處理 class 組合。分為三種模式：

1. **Simple**（Label, Input, Textarea, Checkbox, Radio, Range, FormGroup, Card 子元件, Header 子元件, Sidebar 子元件, Alert 子元件, Avatar 子元件, Dialog 子元件, Dropdown 子元件, Breadcrumb 子元件, Table 子元件, Accordion 子元件, Skeleton, Pagination 等）— 定義 `interface Props { class?: string; [key: string]: any; }`，提取 `class` + `...rest`，使用 `class:list={[baseClass, className]}` 和 `<slot />`。原生表單元件（Input、Textarea、Select、Checkbox、Radio、Label）改以 `interface Props extends HTMLAttributes<"input">`（`import type { HTMLAttributes } from "astro/types"`）取得 `disabled` / `required` / `placeholder` 等原生屬性型別，不用 `[key: string]: any`；與自訂 prop 衝突的原生屬性以 `Omit` 排除（Input 的 `size`、Checkbox / Radio 的 `type`）。Blade 轉換器只解析 `Astro.props` 解構，不受 `interface` 寫法影響。
2. **Composite**（SearchInput, Select, Progress）— 包含包裝器 + 內部子元素（如圖示、輸入框、進度條），props 轉發給內部元素。
3. **Complex**（Button, Toggle, Container, Nav, NavItem, SidebarItem, Badge, Alert, Avatar, PaginationItem）— 有 `variant` / `size` / `active` / `vertical` 等 typed props，使用 `class:list` 組合多個條件 class。

### 側邊欄架構

#### 文檔站點側邊欄（`src/components/sidebar/`）

導航資料集中在 `src/data/component-nav.ts` 中管理（single source of truth），`Sidebar.astro` 和 `PrevNextNav.astro` 共同引用。資料分為：`gettingStarted`、`componentGroups`（含 10 個分組：layouts / basic / typography / navigation / dataDisplay / content / forms / feedback / overlay / ai）、`examplePages`。`allComponentPages` 為所有元件頁的扁平有序陣列，供 prev/next 導航使用。
側邊欄子元件使用 `cu-*` CSS classes（dog-fooding）：`SidebarSection`（`cu-sidebar-section-title`）→ `SidebarGroup`（`cu-sidebar-group` + `cu-sidebar-group-title`）→ `SidebarLink`（`cu-sidebar-item` + `cu-sidebar-item-active`）。
新增元件時需在 `component-nav.ts` 的對應陣列加一筆資料。

元件分類：
- **Components > Typography** — Headings, Kbd, Paragraphs, Blockquote, Lists, Links, Text, HR
- **Components > Basic** — Aspect Ratio, Avatar, Badge, Button, Button Group, Card, Copy Button, Color, Separator
- **Components > Forms** — Checkbox, Checkbox Group, Color Picker, Combobox, Date Picker, Dropzone, File Input, Floating Label, Form Group, Input, Input Group, Label, Multi Select, Number Input, Password Input, Pin Input, Radio, Range, Rating, Search Input, Select, Tag Input, Textarea, Toggle, Toggle Group, Transfer List
- **Components > Data Display** — Accordion, Chart, Code Block, Collapsible, Data Table, Setting Item, Sortable List, Stat Card, Table, Timeline, Tree View
- **Components > Content** — Carousel, Countdown, Diff Viewer, Image Compare, Marquee
- **Components > Feedback** — Alert, Empty State, Notification, Progress, Skeleton, Spinner, Toast
- **Components > Overlay** — Alert Dialog, Command Palette, Context Menu, Dialog, Drawer, Dropdown Menu, Hover Card, Popover, Tooltip, Tour
- **Components > Navigation** — Back to Top, Breadcrumb, Menubar, Pagination, Segmented Control, Speed Dial, Steps, Tabs
- **Components > Layouts** — Container, Filter Bar, Header, Kanban, Nav, Page Header, Resizable Panels, Scroll Area, Sidebar, Toolbar
- **Components > AI** — Chat Bubble, Chat Input, Chat Typing

#### UI Sidebar 元件（`src/components/ui/Sidebar*.astro`）

可重用的 sidebar 元件，供使用者在自己的專案中使用。支援兩層標題結構：

- `cu-sidebar` — 容器（`w-56`，無邊框，邊框由相鄰內容區的 `border-l` 處理）
- `cu-sidebar-header` — 頭部（`pl-9` 與下方連結齊左）
- `cu-sidebar-content` — 可捲動內容區（`py-8 pl-6 pr-2`）
- `cu-sidebar-footer` — 底部
- `cu-sidebar-section` + `cu-sidebar-section-title` — 第一層標題（大寫、寬字距、`text-muted-foreground/70`）
- `cu-sidebar-group` + `cu-sidebar-group-title` — 第二層標題（`font-bold`、`::before` 裝飾橫線 `bg-primary/70`）
- `cu-sidebar-item` / `cu-sidebar-item-active` — 導航項目（`text-[13.5px]`、`hover:bg-muted/60`）
- `cu-sidebar-separator` — 水平分隔線

#### UI Container 元件（`src/components/ui/Container.astro`）

響應式容器元件，支援 6 種最大寬度：

- `cu-container` — 基礎容器（`mx-auto w-full px-4 sm:px-6 lg:px-8`）
- `cu-container-sm` / `cu-container-md` / `cu-container-lg` / `cu-container-xl` / `cu-container-2xl` — 對應 `max-w-screen-*`
- `cu-container-prose` — 適合長文閱讀的寬度（`max-w-prose`）

#### UI Header 元件（`src/components/ui/Header*.astro`）

頂部導航列元件，支援品牌 logo、導航選單、操作按鈕：

- `cu-header` — 容器（`sticky top-0 z-50`、`backdrop-blur-xl`、`bg-background/80` 半透明模糊）
- `cu-header-inner` — 內部 flex 容器（`h-14`、`justify-between`）
- `cu-header-brand` — 左側品牌區（`gap-2.5`）
- `cu-header-nav` — 中間導航區（`flex`、`px-5`，預設永遠可見）
- `cu-header-nav-{sm|md|lg|xl}` — 斷點修飾類別（`hidden {bp}:flex`），控制導航在哪個斷點以上顯示
- `cu-header-nav-start` — 導航靠左（`mr-auto`，緊鄰品牌）
- `cu-header-nav-end` — 導航靠右（`ml-auto`，緊鄰操作區）
- `cu-header-actions` — 右側操作區（`gap-2`）
- `cu-header-mobile-backdrop` — 遮罩層（`fixed inset-0 z-50`、`bg-foreground/30`；關閉為 `display:none`，開啟 `opacity` 過渡 360ms，採 `@starting-style` + `transition-behavior: allow-discrete`）
- `cu-header-mobile-nav` — 右側滑入面板（`fixed right-0 z-[60] w-72`；關閉為 `display:none`、開啟 `translate-x` 過渡 360ms，採 `@starting-style` + `allow-discrete`，與 Drawer 一致）
- `cu-header-mobile-{nav|backdrop}-{sm|md|lg|xl}` — 桌機斷點移除修飾類別（`{bp}:hidden`，含 `[data-cu-mobile-nav-open]` 變體以蓋過開啟狀態）；應與 `HeaderMobileToggle` 的 `breakpoint` 一致（皆預設 `md`）。面板/遮罩預設帶 `hidden` 屬性防 FOUC（CSS 載入前由 UA stylesheet 隱藏），JS 於開啟時移除以還原 a11y 語意
- `cu-header-mobile-toggle-{sm|md|lg|xl}` — 漢堡觸發按鈕的桌機斷點隱藏（`{bp}:hidden`）；dist CSS 不含 Tailwind 工具類別，範例與 `HeaderMobileToggle` 不可用 `md:hidden`，改用這組 class，斷點與 `cu-header-nav-{bp}`、面板 / 遮罩一致
- `cu-header-mobile-header` — 面板頂部（`h-14`、`justify-end`）
- `cu-header-mobile-content` — 面板可捲動內容區（`overflow-y-auto p-4`）
- `cu-header-mobile-close` — 關閉按鈕（`size-9`、`focus-visible:ring-1 ring-ring/40`）

#### UI Nav 元件（`src/components/ui/Nav*.astro`）

導航選單元件，可獨立使用或放在 Header 內，支援水平與垂直排列：

- `cu-nav` — 容器（`flex items-center gap-1`）
- `cu-nav-item` — 導航連結（`text-sm`、`hover:bg-muted/60`）
- `cu-nav-item-active` — 啟用狀態（`bg-primary/8 font-medium text-primary`）
- `cu-nav-vertical` — 垂直排列（`flex-col items-stretch gap-0.5`，適合側邊欄）

#### UI PageHeader 元件（`src/components/ui/PageHeader*.astro`）

頁面標頭元件，用於展示頁面標題、描述和操作按鈕：

- `cu-page-header` — 容器（`flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between`）
- `cu-page-header-content` — 內容區（`min-w-0`）
- `cu-page-header-title` — 標題（`text-3xl md:text-4xl font-bold tracking-tight`）
- `cu-page-header-description` — 描述（`text-sm text-muted-foreground mt-2.5`）
- `cu-page-header-actions` — 操作區（`flex items-center gap-2 shrink-0 sm:mt-1`）
- `cu-page-header-bordered` — 底部分隔線變體（`pb-4 border-b border-border`，opt-in）
- `cu-page-header-centered` — 置中對齊變體（`sm:flex-col sm:items-center sm:text-center`，opt-in）

#### UI FilterBar 元件（`src/components/ui/FilterBar*.astro`）

篩選列元件，用於搜尋和篩選控制項的容器：

- `cu-filter-bar` — 容器（`rounded-xl border border-border bg-card p-4 shadow-sm`）
- `cu-filter-bar-inner` — 內部 flex 容器（`flex flex-col gap-4 lg:flex-row`）
- `cu-filter-bar-search` — 搜尋區（`flex-1`）
- `cu-filter-bar-filters` — 篩選區（`flex flex-wrap items-center gap-2`）

#### UI SettingItem 元件（`src/components/ui/SettingItem*.astro`）

設定項元件，用於設定頁面的單項設定：

- `cu-setting-item` — 容器（`flex items-center justify-between p-4 sm:p-6`）
- `cu-setting-item-content` — 內容區（`space-y-0.5`）
- `cu-setting-item-label` — 標籤（`text-sm font-medium`）
- `cu-setting-item-description` — 描述（`text-sm text-muted-foreground`）
- `cu-setting-item-action` — 操作區（`shrink-0`）

### Dog-fooding 原則

文檔站點的 Header 和 sidebar 元件使用 `cu-*` CSS classes，而非重複寫 inline Tailwind。這確保 UI 元件庫自身的 CSS classes 經過實際使用驗證。文檔站 Header 的內層 `<div>` 因 sidebar 對齊需求保留自訂 padding，不使用 `cu-header-inner`。

### 對齊原則

Header logo 與 sidebar 連結文字齊左：
- `md:` — sidebar `pl-6` + item `px-3` = `2.25rem` → Header `md:pl-9`
- `lg:` — sidebar `lg:pl-8` + item `px-3` = `2.75rem` → Header `lg:pl-11`
- `cu-sidebar-header` — `pl-9`（= content `pl-6` + item `px-3`）

## Style Guide

- 風格簡約細緻、優雅，避免庸俗高亮度的元素和顏色
- 使用淺色陰影營造深淺層次
- 適度使用圓角營造柔和感
- 表單元素使用 `appearance-none` 搭配自訂樣式，避免瀏覽器原生呆板感
- Checkbox 使用 SVG checkmark（`::before` + `mask`，顏色取 `--color-primary-foreground` 以跟隨主題；`:indeterminate` 顯示橫線；`forced-colors` 改用 `CanvasText`），Radio 使用粗 border 內圓點，Toggle 使用純 CSS hidden checkbox + sibling selector
- 所有文字輸入框（Input、Textarea、Select、Search Input）帶有 `hover:border` 微互動
- Range slider 的 thumb 帶有 hover 光暈效果
- 美學參考：
  - [shadcn ui](https://shadcn.github.io/shadcn-ui)
  - [flowbite](https://flowbite.com)
  - [flyonui](https://flyonui.com)

## Adding New Components

### 新增元件完整 Checklist

1. **CSS**：在 `src/styles/components/` 建立獨立 `.css` 檔案定義 CSS 類別（使用 `cu-` 前綴），並在 `src/styles/components.css` 的 `@layer components` 對應區塊（BASIC / FORMS / DATA DISPLAY / CONTENT / FEEDBACK / OVERLAY / NAVIGATION / LAYOUT / AI）加入 `@import` 語句
2. **Astro 元件**：在 `src/components/ui/` 建立對應的 `.astro` 元件檔（必須包含 `interface Props` 型別定義，使用 `class:list` 處理 class 組合）
3. **i18n 翻譯**：在 `src/i18n/pages/components/` 建立翻譯檔（`Record<Locale, {...}>` 格式，包含 en/zh-tw 翻譯）
4. **文檔頁面**：在 `src/pages/components/` 建立文檔頁面（使用 `ComponentPreview` 展示，含 Preview + Code 兩個 tab；引入翻譯並使用 `getLocaleFromUrl` + `useTranslations`，`<Layout>` 傳入 `description={t.description}`（翻譯檔頂層 `description` 需為該頁專屬的一句描述，作為 meta description / `og:description`）；inline code 使用 `cu-code` class；code 範例使用 `cu-` class 系統，非原始 Tailwind utilities）
5. **導航**：在 `src/data/component-nav.ts` 中將元件加入對應的導航陣列（layouts / basic / typography / navigation / dataDisplay / content / forms / feedback / overlay / ai），並把元件名加進 `README.md` 元件分類表的同一分類列（`check:sync` 會檢查）
6. **components.json**：在根目錄 `components.json` 新增元件規格（`cssClasses`、`dataAttributes`、`aria`、`notes`、`example`）
7. **llms.txt**：在根目錄 `llms.txt` 對應分類區塊加入元件說明（CSS class 清單 + HTML 範例）
8. **互動元件 JS**（僅有 JS 互動的元件）：在 `src/scripts/components/` 新增模組並匯出 `setupXxx()`（含 JSDoc + HTML 結構範例），需要追蹤陣列時在 `src/scripts/core/registry.js` 加欄位並於 `src/scripts/index.js` 的 `init()` / `destroy()` / `refresh()` 登記，以 `core/registry.js` 的 `track("清單名", entry)` 登記（不要直接 `registry.X.push`），初始化檢查寫成 `if (el._cuInit) { restore("清單名", el); return; }`，讓同一批元素在 `destroy()` 後再 `init()` 時重新登記；`destroy()` 會停掉的計時器 / window 監聽要在 entry 提供 `resume()`；更新 `src/scripts/cubby-ui.d.ts` 的 `DATA_ATTRS` 常數；使用 `data-*` 屬性管理狀態（非框架狀態管理）；`npm run type-check:scripts` 與 `npm run lint` 須通過（型別規範見下方「互動 JS 型別檢查」）
9. **Dark / Light mode**：在瀏覽器切換 `.dark` class，確認兩種模式下色彩 token、邊框、陰影皆正確；半透明色使用 `color-mix(in srgb, var(--color-*) N%, transparent)` 而非硬編碼 HSL
10. **CSS 規範驗證**：
    - Disabled 狀態：`disabled:pointer-events-none disabled:opacity-50 disabled:bg-muted disabled:text-muted-foreground`（帶 hover border 的輸入元件額外加 `disabled:hover:border-input`）
    - Transition：使用具體屬性（`transition-colors`、`transition-shadow`、`transition-opacity`）+ 明確 `duration-150` 或 `duration-200`，禁止 `transition-all`
    - Focus ring：導航/互動元素加 `focus-visible:ring-1 focus-visible:ring-ring/30`；關閉按鈕用 `ring-ring/40`
    - Forced colors：只靠底色 / 文字色 / 陰影表達的狀態（選取、高亮、目前項目、開關等）在檔尾加 `@media (forced-colors: active)`，慣例見「設計系統」的 Forced colors 狀態樣式；焦點環畫在 sr-only input 以外元素上的，代理元素加 `outline: 2px solid Highlight`。在 `tests/e2e/fixtures/forced-colors.html` 加狀態、`forced-colors.spec.ts` 加斷言
11. **build 驗證**：執行 `npm run build` 確認 CSS 正確編譯（`@apply` 全部展開，無編譯錯誤）；有 JS 互動的元件另在 `tests/e2e/` 加 fixture 與 spec，執行 `npm run test:e2e`；`npm run check:sync` 會驗證新 `data-cu-*` 屬性已列入 `DATA_ATTRS`
12. **dev 驗證**：執行 `npm run dev` 確認 `i18n:routes` 自動產生 `src/pages/zh-tw/components/` 路由，en/zh-tw 兩語言頁面皆正常顯示

### 修改已有元件時的額外確認

- 修改 class 名稱 → 同步更新 `components.json`、`llms.txt`、docs 頁面範例
- 修改 `data-*` attribute → 同步更新 `components.json`、`llms.txt`、`cubby-ui.d.ts` 的 `DATA_ATTRS`
- 修改視覺設計 → 確認 dark/light 兩種模式與 forced colors（Windows 高對比）皆正確

## Language

使用繁體中文。中文字元和英文字元之間加上一個半形空白字元。