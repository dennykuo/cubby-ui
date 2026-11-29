# Cubby UI

框架無關的 UI 元件庫，風格類似 shadcn/ui，使用純 HTML + Tailwind CSS 構建。元件設計為可直接複製貼上使用，不依賴 React、Vue 或任何前端框架。

**文檔站**：<https://dennykuo.github.io/cubby-ui/>（每次 `main` 的 CI 通過後自動部署）

## Installation

套件以 `cubby-ui` 發布到 npm（發布流程見「版本發布」），每個版本的 GitHub Release 另附上可直接安裝的 tarball。npm、tarball 與 CDN 取得的都是預先建置好的 `dist/`，安裝時不需要執行建置。

### CDN

最快速的方式，無需任何建置工具（建議鎖定主版本，例如 `@0.5`）：

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/cubby-ui@0.5/dist/core/cubby-ui.min.css" />
</head>
<body>
  <!-- Your content -->
  <!-- data-cu-observe：之後動態加入 / 移除的元件自動初始化與清理（Livewire、HTMX、Turbo） -->
  <script src="https://cdn.jsdelivr.net/npm/cubby-ui@0.5/dist/core/cubby-ui.min.js" data-cu-observe></script>
</body>
</html>
```

unpkg 亦可：`https://unpkg.com/cubby-ui@0.5/dist/core/cubby-ui.min.css`。

### NPM

適合使用 Vite、Webpack 等打包工具的專案：

```bash
npm install cubby-ui
```

```javascript
import "cubby-ui/css";   // 全部元件的 CSS
import "cubby-ui";       // 全部互動元件，DOMContentLoaded 時自動初始化
```

只需要部分元件時可按需引入（CSS 依分類、JS 依元件）：

```javascript
import "cubby-ui/css/base";      // 必要：preflight、設計 token、焦點、reduced motion 與共用動畫
import "cubby-ui/css/overlay";   // 分類：typography、basic、forms、data-display、feedback、overlay、navigation、content、layout、ai

import { register, init } from "cubby-ui/esm/core";
import dropdown from "cubby-ui/esm/components/dropdown";
register(dropdown);
init();
```

### GitHub Release tarball

不經過 npm registry 時，直接安裝 Release 附件（內含建置好的 `dist/`，安裝時不建置）：

```bash
npm install https://github.com/dennykuo/cubby-ui/releases/download/v0.5.0/cubby-ui-0.5.0.tgz
```

### Git 分支（開發版）

需要尚未發布的變更時才使用。以 git URL 安裝時 npm 會執行 `prepare`（`build:all`），需要安裝 devDependencies 並在本機建置：

```bash
npm install git+ssh://git@github.com:dennykuo/cubby-ui.git#develop
```

### Tailwind CSS v4 原始碼

已使用 Tailwind CSS v4 的專案可改為引入元件原始碼，由你的 Tailwind 編譯，並以 `@theme` 覆寫任何設計 token：

```css
@import "tailwindcss";
@import "cubby-ui/tailwind.css";

@theme {
  --color-primary: oklch(0.55 0.2 260);
}
```

## 瀏覽器支援

支援基準為 **Baseline 2024**：Chrome / Edge 120+、Firefox 121+、Safari 17.2+（含 iOS Safari）。

- CSS 依賴 `:has()`、`@starting-style`、`transition-behavior: allow-discrete`、`color-mix()`、原生 `<dialog>` 與 Popover API；`field-sizing`（Textarea 自動高度）為漸進增強，不支援時維持固定高度
- JS 以 esbuild 依同一基準輸出（`scripts/build-js.mjs` 的 `BROWSER_TARGETS`），不再降級為 ES5
- 由右至左（RTL）：元件 CSS 以邏輯屬性撰寫，`<html dir="rtl">`（或容器的 `dir`）即會鏡像；以實體方向命名的 class（`cu-drawer-left` / `right`、Toast 的位置 class）維持原本的一側
- E2E 在 Chromium、Firefox、WebKit 三種引擎執行（`playwright.config.ts`）；forced colors 模擬與剪貼簿讀寫只有 Chromium 支援，相關 spec 只在 Chromium 跑

## Tech Stack

- **Tailwind CSS v4** — 使用 CSS `@theme` 指令定義設計 token
- **Vanilla JS** — 極少量，僅用於互動效果，使用 `data-*` 屬性管理狀態
- **元件規格**（`src/components/spec/`，TSX）— Astro 元件與 Laravel Blade 元件的單一來源
- **Astro 5** — 文檔站點（開發用）

## Commands

```bash
npm run dev         # 啟動開發伺服器（i18n 路由由 Vite plugin 自動同步）
npm run build       # 建置 NPM 套件至 dist/（CSS 完整包與分類包、UMD + ESM JS、Tailwind 原始碼入口）
npm run build:blade # 由元件規格產生 Laravel Blade 元件至 dist/laravel/
npm run build:all   # 一次建置全部（build + build:blade）
npm run build:docs  # 建置文檔站點至 docs/
npm run spec:build  # 由元件規格產生 src/components/ui/*.astro
npm run meta:build  # 由 src/components/meta/ 等來源產生 components.json、llms.txt、README 分類表、DATA_ATTRS
npm run test        # check:sync → meta:check → spec:check → test:blade → test:spec → test:e2e
npm run check:links # 檢查文檔站站內連結（需先 build:docs）
npm run preview     # 預覽建置結果
```

> `prepare` script 會在 `npm install`（含 git URL 安裝）時自動執行 `build:all`，確保 `dist/` 產出可用。

## JavaScript API

互動元件在 `DOMContentLoaded` 自動初始化，以 `data-*` 屬性驅動，一般情況不需要呼叫 JS。

```js
CubbyUI.init(root?)       // 初始化（整份文件或 root 內），可重複呼叫
CubbyUI.destroy()         // 停止所有追蹤與 document 級監聽（SPA 換頁前）；之後 init() 會重新登記
CubbyUI.refresh()         // 清理已移除的元素並重新 init()
CubbyUI.observe(root?)    // 監看 DOM 變動：新增的元件自動初始化、移除的自動清理（或在 <script> / <html> 加 data-cu-observe）
CubbyUI.get(el, name?)    // 元件實例：浮層類提供 open() / close() / toggle() / isOpen()，Tabs 提供 select(value)
CubbyUI.register(CubbyUI.defineComponent({ name, selector, setup(el, ctx) { … } }))  // 自訂元件，共用同一套生命週期
CubbyUI.toast.show({ title, description, variant, duration, action })
CubbyUI.DATA_ATTRS        // 全部 data-* 屬性名稱
```

事件一律為 `cu:<元件>:<事件>`（可冒泡、可取消，元件名與 `data-cu-<元件>` 相同），例如 `cu:multi-select:change`、`cu:dropdown:open`；完整列表見 `cubby-ui.d.ts` 的 `CubbyUIEvents`。

## 版本發布

1. 每個使用者可感知的變更附一個 changeset（`npm run changeset`，或直接新增 `.changeset/*.md`）
2. 合併到 `main` 且 CI 通過後，`.github/workflows/release.yml` 開出「Version Packages」PR（決定版本號、寫入 CHANGELOG）
3. 合併該 PR 後自動發布到 npm（repo secret `NPM_TOKEN`），建立 GitHub Release 並附上套件 tarball

公開介面（CSS class、`data-cu-*`、事件、token、JS API、Blade 元件與 props）的穩定性與棄用政策見 [API.md](./API.md)。

## 元件系統

元件有兩個層次：

1. **CSS 類別層**（`src/styles/components.css` + `src/styles/components/*.css`）— 在 `@layer components` 中定義，使用 `cu-` 前綴
2. **元件層**（`src/components/spec/`）— 以 TSX 撰寫的元件規格，產生 Astro 元件（`src/components/ui/`，文檔站使用）與 Laravel Blade 元件（`dist/laravel/`），兩者的 HTML 由 `npm run test:spec` 逐一比對

### CSS 類別命名規則

所有元件類別使用 `cu-` 前綴：

- 基礎類別：`cu-{component}`（例如 `cu-button`, `cu-input`, `cu-card`）
- 變體類別：`cu-{component}-{variant}`（例如 `cu-button-destructive`, `cu-button-outline`）
- 尺寸類別：`cu-{component}-{size}`（例如 `cu-button-sm`, `cu-button-lg`）
- 子元件：`cu-{component}-{part}`（例如 `cu-card-header`, `cu-sidebar-content`）
- 包裝器：`cu-{component}-wrapper`（例如 `cu-checkbox-wrapper`）
- 狀態類別：`cu-{component}-{part}-{state}`（例如 `cu-sidebar-item-active`）

### 元件分類

分類與順序和文檔站側邊欄一致：下表由 `npm run meta:build` 依 `src/data/component-nav.ts` 產生，不要直接編輯。

<!-- generated:component-table:start（npm run meta:build，來源 src/data/component-nav.ts）-->
| 分類 | 元件 |
|------|------|
| Layouts | Container, Filter Bar, Header, Kanban, Nav, Page Header, Resizable Panels, Scroll Area, Sidebar, Toolbar |
| Basic | Aspect Ratio, Avatar, Badge, Button, Button Group, Card, Copy Button, Color, Separator |
| Typography | Headings, Kbd, Paragraphs, Blockquote, Lists, Links, Text, HR |
| Navigation | Breadcrumb, Menubar, Pagination, Segmented Control, Speed Dial, Steps, Tabs, Back to Top |
| Data Display | Accordion, Chart, Code Block, Collapsible, Data Table, Setting Item, Sortable List, Stat Card, Table, Timeline, Tree View |
| Content | Carousel, Countdown, Diff Viewer, Image Compare, Marquee |
| Forms | Checkbox, Checkbox Group, Color Picker, Combobox, Date Picker, Dropzone, File Input, Floating Label, Form Group, Input, Input Group, Label, Multi Select, Number Input, Password Input, Pin Input, Radio, Range, Rating, Search Input, Select, Tag Input, Textarea, Toggle, Toggle Group, Transfer List |
| Feedback | Alert, Empty State, Progress, Skeleton, Notification, Spinner, Toast |
| Overlay | Alert Dialog, Command Palette, Context Menu, Dialog, Drawer, Dropdown Menu, Hover Card, Popover, Tooltip, Tour |
| AI | Chat Bubble, Chat Input, Chat Typing |
<!-- generated:component-table:end -->

## Style Guide

- 風格簡約細緻、優雅，避免庸俗高亮度的元素和顏色
- 使用淺色陰影營造深淺層次
- 適度使用圓角營造柔和感
- 表單元素使用 `appearance-none` 搭配自訂樣式，避免瀏覽器原生呆板感
- Checkbox 使用 SVG checkmark，Radio 使用粗 border 內圓點，Toggle 使用純 CSS hidden checkbox + sibling selector
- 所有文字輸入框（Input、Textarea、Select、Search Input）帶有 `hover:border` 微互動
- Range slider 的 thumb 帶有 hover 光暈效果

## For AI Coding Assistants

Cubby UI 提供以下機器可讀資源，讓 AI coding tools 能精確產出正確的 HTML 結構與 class 組合：

| 檔案 | 格式 | 內容 |
|------|------|------|
| [`llms.txt`](./llms.txt) | 純文字 | 完整元件清單、CSS class 說明、`data-*` attribute 對照表、HTML 範例 |
| [`components.json`](./components.json) | JSON | 機器可讀元件 manifest（cssClasses、dataAttributes、ARIA roles、notes） |

```js
// 程式化讀取元件規格
import manifest from 'cubby-ui/components.json';
const button = manifest.components.find(c => c.name === 'Button');
// → { cssClasses: { base: 'cu-button', variants: [...] }, interactive: false, ... }
```

大多數 AI coding tools（Cursor、Claude Code、GitHub Copilot）會自動讀取專案根目錄的 `llms.txt`。

### Laravel Blade

套件內含自動生成的 Blade 匿名元件，在 `AppServiceProvider` 加一行即可從 `node_modules` 直接載入：

```php
// app/Providers/AppServiceProvider.php boot()
Blade::anonymousComponentPath(base_path('node_modules/cubby-ui/dist/laravel/components'));
```

元件以 `<x-cu.button>`、`<x-cu.card.header>` 使用，路徑要指到 `components` 資料夾本身（不是 `components/cu`）。套件不支援 `<x-cu::*>` 寫法，原因與遷移方式見 `dist/laravel/README.md` 的「疑難排解」。

CSS / JS 透過 Vite 引入：

```js
// resources/js/app.js
import 'cubby-ui/css';
import 'cubby-ui';
```

所有資源皆從 `node_modules` 載入，`npm update cubby-ui` 即自動更新全部。詳細設定請參考 `dist/laravel/README.md`。`dist/laravel/components/cu/` 內另有 AI 友善文件（`README.md` + `components.json`），供 AI Agent 理解如何使用 `<x-cu.*>` 元件。

## 參考套件

- [shadcn ui](https://shadcn.github.io/shadcn-ui)
- [flowbite](https://flowbite.com)
- [flyonui](https://flyonui.com)
- [Tailwind CSS](https://tailwindcss.com)
