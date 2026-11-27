# 文檔站（Astro）

> 部署、SEO、站內路徑、國際化、側邊欄與對齊。

## 部署（GitHub Pages）

`.github/workflows/deploy-docs.yml` 在 `main` 的 CI 成功後（`workflow_run`）或手動觸發時，以 `actions/configure-pages` 取得網址與子路徑，帶入 `SITE_URL` / `BASE_PATH` 執行 `build:docs` → `check:links`，再以 `upload-pages-artifact` + `deploy-pages` 發布 `docs/`。專案站網址為 `https://dennykuo.github.io/cubby-ui/`（repo Settings → Pages 的 Source 須設為 GitHub Actions）。CI（`ci.yml`）同樣以 `SITE_URL=https://dennykuo.github.io` + `BASE_PATH=/cubby-ui` 建置文檔站並跑連結檢查與 smoke test，驗證的即是部署設定。

**SEO**：`Layout.astro` 依頁面輸出 meta description、Open Graph（`og:title` / `og:description` / `og:type` / `og:site_name` / `og:locale`（`en_US` / `zh_TW`）+ `og:locale:alternate`）、`twitter:card=summary` 與 hreflang（`en` / `zh-TW` / `x-default` 指向英文版）。設定 `SITE_URL`（`astro.config.mjs` 的 `site`）時另輸出含 base 的絕對網址：`<link rel="canonical">`、`og:url`、hreflang（尾端加斜線，與 GitHub Pages 實際網址及 sitemap 一致，由 `src/utils/seo.ts` 的 `absoluteUrl()` 產生）與 `<link rel="sitemap">`；未設定時不輸出 canonical / `og:url` / sitemap，hreflang 為站內相對路徑。`@astrojs/sitemap` 只在有 `SITE_URL` 時載入，產生 `sitemap-index.xml`（含 en / zh-TW 對應，排除 `examples/**/404` 示範頁）；`src/pages/robots.txt.ts` 以 endpoint 產生 `robots.txt`（有 site 時列出 sitemap 絕對網址；i18n 路由同步只複製 `.astro`，不會產生 `/zh-tw/robots.txt`）。注意 GitHub Pages 專案站的 `robots.txt` 位於子路徑，爬蟲只認網域根目錄的 robots.txt，sitemap 實際上需透過 `<link rel="sitemap">` 或 Search Console 提交。

**站內路徑規則**：`astro.config.mjs` 的 `base` 來自 `BASE_PATH`，所有站內連結必須經過 `src/utils/paths.ts`：
- 文檔頁連結用 `localizePath(path, locale)`（已含 base）；語言切換用 `getAlternatePath()`（輸入可含 base，輸出含 base）
- 其他根路徑連結（範例頁、favicon、表單 `action`）用 `withBase("/examples/...")`；非根路徑（`#`、外部 URL）原樣回傳
- 比對目前頁面時先 `stripBase(Astro.url.pathname)` 再與導航資料（不含 base）比較；`getLocaleFromUrl()` 已內建
- 不要在 `.astro` 中寫死 `href="/..."`，CI 的 `check:links` 會失敗；靜態資源放 `public/`（目前僅 `favicon.svg`）
- 每個使用 `Layout` 的頁面都要傳 `description`：元件頁為 `<Layout … description={t.description}>`（翻譯檔頂層 `description`，即頁面副標題；含 `<code>` 等 HTML 時 Layout 以 `toPlainText()` 轉純文字），核心頁用各自翻譯檔的 `description`（首頁為 `home.ts` 的 `metaDescription`）。未傳入時退回 `ui.ts` 的 `siteDescription`，`docs-smoke.spec.ts` 的 `docs SEO` 測試會因此失敗（也會檢查各頁描述不重複）

## 國際化（i18n）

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

## Astro 元件（由規格產生）

`src/components/ui/*.astro` 由元件規格產生（`npm run spec:build`，檔頭標註 "Generated from src/components/spec — do not edit"），只供文檔站使用、未出貨。產生的元件一律有 `interface Props`（原生表單元件以 `extends HTMLAttributes<"input">` 等取得原生屬性型別、以 `Omit` 排除衝突的屬性，其他元件為 `[key: string]: any`）、以 `class:list` 合併使用者 `class`、以 `{...rest}` 透傳其餘屬性。要改元件的 HTML 或 props 時改規格，見 [`component-spec.md`](./component-spec.md)。

## 側邊欄架構

### 文檔站點側邊欄（`src/components/sidebar/`）

導航資料集中在 `src/data/component-nav.ts` 中管理（single source of truth），`Sidebar.astro` 和 `PrevNextNav.astro` 共同引用。資料分為：`gettingStarted`、`componentGroups`（含 10 個分組：layouts / basic / typography / navigation / dataDisplay / content / forms / feedback / overlay / ai）、`examplePages`。`allComponentPages` 為所有元件頁的扁平有序陣列，供 prev/next 導航使用。
側邊欄子元件使用 `cu-*` CSS classes（dog-fooding）：`SidebarSection`（`cu-sidebar-section-title`）→ `SidebarGroup`（`cu-sidebar-group` + `cu-sidebar-group-title`）→ `SidebarLink`（`cu-sidebar-item` + `cu-sidebar-item-active`）。
新增元件時需在 `component-nav.ts` 的對應陣列加一筆資料。

元件分類以 `component-nav.ts` 為準（README 的元件分類表由 `npm run meta:build` 依它產生，CSS 的分類區塊與分類 CSS 包也對應這 10 組）。

## Dog-fooding 原則

文檔站點的 Header 和 sidebar 元件使用 `cu-*` CSS classes，而非重複寫 inline Tailwind。這確保 UI 元件庫自身的 CSS classes 經過實際使用驗證。文檔站 Header 的內層 `<div>` 因 sidebar 對齊需求保留自訂 padding，不使用 `cu-header-inner`。

## 對齊原則

Header logo 與 sidebar 連結文字齊左：
- `md:` — sidebar `pl-6` + item `px-3` = `2.25rem` → Header `md:pl-9`
- `lg:` — sidebar `lg:pl-8` + item `px-3` = `2.75rem` → Header `lg:pl-11`
- `cu-sidebar-header` — `pl-9`（= content `pl-6` + item `px-3`）
