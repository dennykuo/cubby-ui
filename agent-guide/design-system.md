# 設計系統與 CSS

> 元件 CSS 的層次、命名、設計 token 與視覺規範（forced colors 另見 forced-colors.md）。

## 元件系統

元件有兩個層次：

1. **CSS 類別層**（`src/styles/components.css` + `src/styles/components/*.css`）— 在 `@layer components` 中定義，使用 `cu-` 前綴（Cubby）。`components.css` 僅包含 `@layer components {}` 包裝和 `@import` 語句，各元件 CSS 規則拆分至 `components/` 資料夾的獨立檔案。CSS 按領域分十個區塊：`TYPOGRAPHY`（Headings, Kbd, Paragraph, Blockquote, List, Link, Text, HR）→ `BASIC`（Aspect Ratio, Avatar, Badge, Button, Button Group, Card, Copy Button, Separator）→ `FORMS`（Checkbox, Checkbox Group, Color Picker, Date Picker, Floating Label, Input Group, Listbox, Combobox, Password Input, Pin Input, Rating, Tag Input, Toggle Group ~ Transfer List）→ `DATA DISPLAY`（Accordion, Chart, Code Block, Collapsible, Data Table, Setting Item, Sortable List, Stat, Table, Timeline, Tree View）→ `CONTENT`（Carousel, Countdown, Diff Viewer, Image Compare, Marquee）→ `FEEDBACK`（Alert, Empty State, Progress, Skeleton, Toast）→ `OVERLAY`（Alert Dialog, Command Palette, Context Menu, Dialog, Drawer, Dropdown, Hover Card, Popover, Tooltip）→ `NAVIGATION`（Breadcrumb, Menubar, Pagination, Segmented Control, Steps, Tabs）→ `LAYOUT`（Container, Filter Bar, Header, Nav, Page Header, Resizable Panels, Scroll Area, Sidebar, Toolbar）→ `AI`（Chat Bubble, Chat Input, Chat Typing）。這是元件的核心，純 HTML 專案可以只用這些 CSS 類別。共用結構透過 `listbox.css` 以逗號選擇器去重（Combobox / Multi Select 共用 7 組 class）。
2. **元件規格層**（`src/components/spec/`）— 以 TSX 寫一次 HTML 模板與 props，產生 Astro 元件（`src/components/ui/`，文檔站使用）與 Laravel Blade 元件（出貨），見 [`component-spec.md`](./component-spec.md)。

## CSS 類別命名規則

所有元件類別使用 `cu-` 前綴（字面寫在 CSS、規格與 JS 中；前綴不可設定，見 `references/PLAN-4.md` #10）：

- 基礎類別：`cu-{component}`（例如 `cu-button`, `cu-input`, `cu-card`, `cu-sidebar`）
- 變體類別：`cu-{component}-{variant}`（例如 `cu-button-destructive`, `cu-button-outline`）
- 尺寸類別：`cu-{component}-{size}`（例如 `cu-button-sm`, `cu-button-lg`, `cu-toggle-sm`）
- 子元件：`cu-{component}-{part}`（例如 `cu-card-header`, `cu-sidebar-content`, `cu-sidebar-item`）
- 包裝器：`cu-{component}-wrapper`（例如 `cu-checkbox-wrapper`, `cu-toggle-wrapper`, `cu-select-wrapper`）
- 狀態類別：`cu-{component}-{part}-{state}`（例如 `cu-sidebar-item-active`）
- 修飾類別：`cu-{component}-{modifier}`（例如 `cu-card-hover` opt-in hover 陰影）

## 書寫方向（RTL）

元件 CSS 的水平方向一律用邏輯屬性：`ms-*` / `me-*`、`ps-*` / `pe-*`、`start-*` / `end-*`（不用 Tailwind 4.2 才有的 `inset-s-*`，`dist/tailwind/` 由使用者自己的 Tailwind v4 編譯）、`border-s` / `border-e`、`rounded-s-*` / `rounded-e-*` / `rounded-ss/se/es/ee-*`、`text-start` / `text-end`，原生屬性用 `margin-inline-start`、`inset-inline-end` 等。沒有邏輯版本的（漸層方向、箭頭圖示、以 `translate` 置中對齊的定位）以 `:dir(rtl)` 覆寫（例如 Tabs 捲動按鈕、Timeline 圓點與 alternating 中線）。JS 讀寫水平捲動時注意 RTL 的 `scrollLeft` 由 0 往負值走（Tabs 以 `Math.abs(scrollLeft)` 判斷距離起始側）。`tests/e2e/rtl.spec.ts`（`fixtures/rtl.html`）驗證鏡像，`tabs-scroll.spec.ts` 驗證捲動方向。

刻意維持實體方向（新增元件時比照）：

- **名稱本身帶方向的 class**：`cu-drawer-left/right/top/bottom`、Toast container 的 `*-bottom-right` 等位置、Tooltip 的 left / right 位置與箭頭、Speed Dial 的位置與水平展開
- **由 JS 以實體座標計算**：Tour 箭頭與定位、Image Compare、Color Picker 指標、Rating 半星（`clientX` / `left %`、`clip-path`）、Toggle thumb（`translate-x`）
- **滑入動畫**：Sidebar overlay、Header 行動版面板（`left-0` / `right-0` 搭配 `translateX`）
- **圖示與裝飾**：Carousel prev / next 箭頭、Data Table / Tree View 的 chevron 旋轉、Progress 漸層與條紋、Marquee / Skeleton 漸層、Avatar forced colors 的 away 漸層、Floating Label 的 `origin-top-left`（只用 translateY，不影響畫面）

Back to Top 預設在結束側角落，`cu-back-to-top-left` 放在起始側（LTR 左下、RTL 右下）——名稱沿用舊版，語意為「預設的另一側」。

## 設計系統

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
- Tooltip 顯示時機：`:hover`，或鍵盤焦點落在 trigger 上（`.cu-tooltip:focus-visible` / `.cu-tooltip:has(:focus-visible)`）。刻意不用 Hover Card 純 CSS 模式的 `:focus-within`：提示是不可互動的純文字，不需要在焦點移進內容時保持開啟；而滑鼠點擊按鈕也會讓按鈕取得焦點，`:focus-within` 會讓提示在指標移開後卡在畫面上（`tests/e2e/tooltip.spec.ts` 驗證）
- Separator base class（`cu-separator`）僅含 `shrink-0 bg-border`，需明確搭配 `cu-separator-horizontal`（`h-px w-full`）或 `cu-separator-vertical`（`h-full w-px`）指定方向
- 展開收合觸發器（Accordion、Collapsible、Tree View）使用 `outline-none` 搭配輕量 `focus-visible:ring-1 focus-visible:ring-ring/30` 焦點環
- 導航互動元素（Tabs、Pagination、Nav、Breadcrumb、Menubar）使用 `outline-none` 搭配 `focus-visible:ring-1 focus-visible:ring-ring/30`
- Dialog / Drawer / Alert 的 close 按鈕使用 `focus-visible:ring-1 focus-visible:ring-ring/40`
- Chat Input send / attach 按鈕屬於主要互動元素，使用模式 A（`ring-2 ring-ring/40 ring-offset-2`）
- 焦點環全站預設（`theme.css`）：`ring-offset-*` 的間隙色在 base layer 以 `--tw-ring-offset-color: var(--color-background)` 設在每個元素上（Tailwind 預設為白色，暗色模式會多一圈白邊），元件不需再加 `ring-offset-background`，`ring-offset-{color}` 仍可覆寫；forced colors（Windows 高對比）會移除 box-shadow，`:focus-visible` 改畫 `2px solid Highlight` outline（刻意不放進 `@layer`，才能蓋過元件與工具類別的 `outline-none`）。只靠顏色表達的狀態需另加 forced colors 樣式（例如 Rating 的實心 / 空心星，其餘見下一條），`tests/e2e/focus-ring.spec.ts` 驗證
- Forced colors（Windows 高對比）：只靠底色 / 文字色 / 陰影表達的狀態在元件 CSS 檔尾加 `@media (forced-colors: active)`；選取 / 高亮以 `Highlight` 填滿 + `HighlightText` 並搭配 `forced-color-adjust: none`，其他狀態改用形狀（外框、實心 / 空心）。各元件的做法與理由見 [`forced-colors.md`](./forced-colors.md)
- Code Block 刻意使用硬編碼 `zinc-*` 色彩（非設計 token），因為程式碼區塊需要始終維持深色背景以確保語法高亮可讀性，與主題色彩解耦；複製狀態同理使用固定色階：成功（`data-cu-copied`）`green-400`、失敗（`data-cu-copy-failed`）`red-400`（light 變體 `green-800` / `red-700`），暗色頁面的 success / destructive token 在 zinc 深色區塊上對比不足；按鈕的 hover 樣式以 `:not([data-cu-copied], [data-cu-copy-failed])` 排除狀態中的按鈕，點擊後滑鼠停在按鈕上時狀態色才不會被蓋過
- Pin Input 預設 `h-10 w-10`（非標準表單 `h-9`），因為正方形格子需要較大尺寸以確保可讀性與點擊面積
- Textarea 使用 `py-2`（非標準表單 `py-1`），因為多行輸入需要額外垂直間距以提升閱讀體驗
- Chat 系列元件（Chat Input、Chat Message、Chat Typing）使用 `rounded-2xl`（非標準浮層 `rounded-xl`），遵循 chat UI 慣例（iMessage/WhatsApp 氣泡感）
- Card 支援水平佈局：`cu-card-horizontal`（flex-row）+ `cu-card-horizontal-img`（w-48 側圖）；頂部圖片 `cu-card-img-top`（負邊距貼合邊框圓角）；可選取 `cu-card-selectable`（`:has(input:checked)` CSS-only 選取）
- Avatar 方形變體：`cu-avatar-square`（`rounded-lg`）
- Badge 脈衝動畫：`cu-badge-dot-animated`（在 `cu-badge-dot` 基礎上加入 pulse 動畫）
- Toast action 按鈕：`cu-toast-action`（容器）+ `cu-toast-action-btn`（按鈕樣式）
- Timeline 交錯排列：`cu-timeline-alternating`（置中軸線，`:nth-child(odd/even)` 在結束側 / 起始側半邊交替，LTR 第一項在右半）；水平排列：`cu-timeline-horizontal`（flex 橫向）
- Timeline dot 色彩背景使用 `color-mix(in srgb, var(--color-*) 12%, var(--color-background))` 產生不透明實色，避免直線透過圓圈顯示
- Timeline dot 以 `translate` 置中對齊線條：基礎版 `-start-8 -translate-x-1/2`，`:dir(rtl)` 改為 `translate-x-1/2`（往起始側退半個寬度）；horizontal（`start-1/2`）與 alternating 奇數項（`start-0`）沿用這組，alternating 偶數項為 `end-0 translate-x-1/2`、RTL 反向；alternating 中線 `start-1/2 -translate-x-px`、RTL 為 `translate-x-px`。`rtl.spec.ts` 以同頁 LTR 對照組比對三種排列的鏡像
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
- Copy Button：`data-cu-copy` / `data-cu-copy-target` 由 Copy Button 定義的 `listeners.click`（document 級 delegated handler，`init()` 後才註冊、`destroy()` 移除；初始化後新增的按鈕不需重新 `init()`）處理；狀態屬性 `data-cu-copied` / `data-cu-copy-failed` 以 CSS 切換 `cu-copy-button-icon` / `cu-copy-button-check`；訊息經共用 `[data-cu-copy-live]` aria-live 區域播報；Clipboard API 失敗時退回 `execCommand('copy')`。寫入、播報與狀態設定 / 還原抽在 `core/clipboard.js`，Code Block（`data-cu-code-block-copy`）共用同一套：相同狀態屬性與 live region，訊息由根元素的 `data-cu-code-block-success-text` / `data-cu-code-block-error-text` 設定，事件為 `cu:code-block:copy` / `cu:code-block:error`

### UI Sidebar 元件（`src/components/ui/Sidebar*.astro`）

可重用的 sidebar 元件，供使用者在自己的專案中使用。支援兩層標題結構：

- `cu-sidebar` — 容器（`w-56`，無邊框，邊框由相鄰內容區的 `border-l` 處理）
- `cu-sidebar-header` — 頭部（`pl-9` 與下方連結齊左）
- `cu-sidebar-content` — 可捲動內容區（`py-8 pl-6 pr-2`）
- `cu-sidebar-footer` — 底部
- `cu-sidebar-section` + `cu-sidebar-section-title` — 第一層標題（大寫、寬字距、`text-muted-foreground/70`）
- `cu-sidebar-group` + `cu-sidebar-group-title` — 第二層標題（`font-bold`、`::before` 裝飾橫線 `bg-primary/70`）
- `cu-sidebar-item` / `cu-sidebar-item-active` — 導航項目（`text-[13.5px]`、`hover:bg-muted/60`）
- `cu-sidebar-separator` — 水平分隔線

### UI Container 元件（`src/components/ui/Container.astro`）

響應式容器元件，支援 6 種最大寬度：

- `cu-container` — 基礎容器（`mx-auto w-full px-4 sm:px-6 lg:px-8`）
- `cu-container-sm` / `cu-container-md` / `cu-container-lg` / `cu-container-xl` / `cu-container-2xl` — 對應 `max-w-screen-*`
- `cu-container-prose` — 適合長文閱讀的寬度（`max-w-prose`）

### UI Header 元件（`src/components/ui/Header*.astro`）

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

### UI Nav 元件（`src/components/ui/Nav*.astro`）

導航選單元件，可獨立使用或放在 Header 內，支援水平與垂直排列：

- `cu-nav` — 容器（`flex items-center gap-1`）
- `cu-nav-item` — 導航連結（`text-sm`、`hover:bg-muted/60`）
- `cu-nav-item-active` — 啟用狀態（`bg-primary/8 font-medium text-primary`）
- `cu-nav-vertical` — 垂直排列（`flex-col items-stretch gap-0.5`，適合側邊欄）

### UI PageHeader 元件（`src/components/ui/PageHeader*.astro`）

頁面標頭元件，用於展示頁面標題、描述和操作按鈕：

- `cu-page-header` — 容器（`flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between`）
- `cu-page-header-content` — 內容區（`min-w-0`）
- `cu-page-header-title` — 標題（`text-3xl md:text-4xl font-bold tracking-tight`）
- `cu-page-header-description` — 描述（`text-sm text-muted-foreground mt-2.5`）
- `cu-page-header-actions` — 操作區（`flex items-center gap-2 shrink-0 sm:mt-1`）
- `cu-page-header-bordered` — 底部分隔線變體（`pb-4 border-b border-border`，opt-in）
- `cu-page-header-centered` — 置中對齊變體（`sm:flex-col sm:items-center sm:text-center`，opt-in）

### UI FilterBar 元件（`src/components/ui/FilterBar*.astro`）

篩選列元件，用於搜尋和篩選控制項的容器：

- `cu-filter-bar` — 容器（`rounded-xl border border-border bg-card p-4 shadow-sm`）
- `cu-filter-bar-inner` — 內部 flex 容器（`flex flex-col gap-4 lg:flex-row`）
- `cu-filter-bar-search` — 搜尋區（`flex-1`）
- `cu-filter-bar-filters` — 篩選區（`flex flex-wrap items-center gap-2`）

### UI SettingItem 元件（`src/components/ui/SettingItem*.astro`）

設定項元件，用於設定頁面的單項設定：

- `cu-setting-item` — 容器（`flex items-center justify-between p-4 sm:p-6`）
- `cu-setting-item-content` — 內容區（`space-y-0.5`）
- `cu-setting-item-label` — 標籤（`text-sm font-medium`）
- `cu-setting-item-description` — 描述（`text-sm text-muted-foreground`）
- `cu-setting-item-action` — 操作區（`shrink-0`）
