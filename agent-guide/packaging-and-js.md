# 套件產物與互動 JS

> dist 結構、Blade、互動 JS 架構、ARIA、公開 API、型別檢查與格式化。

## NPM 套件打包

執行 `npm run build`（`scripts/build-css.mjs` + `scripts/build-js.mjs`）後產生：

```
dist/
├── core/                       # 框架無關的核心檔案
│   ├── cubby-ui.css / .min.css # 全部元件 CSS（@apply 已展開、source(none) 不含 utility；color-mix fallback 已展開，見下）
│   ├── css/                    # 分類 CSS：base.css（preflight + 全部 token + 焦點 + reduced motion + 跨分類共用的 keyframes）與
│   │                           #   typography / basic / forms / data-display / feedback / overlay / navigation / content / layout / ai
│   ├── cubby-ui.js / .min.js   # 互動元件 JS（UMD：CommonJS / AMD / window.CubbyUI），自動初始化
│   ├── cubby-ui.min.js.map
│   └── cubby-ui.d.ts           # 公開型別（CubbyUI API、CubbyUIEvents、DATA_ATTRS、元件定義型別）
├── esm/                        # 按需引入：index.js（全量 + 自動初始化）、core.js（只有核心）、components/<name>.js、chunks/
│   ├── core.d.ts / component.d.ts
├── tailwind/                   # Tailwind v4 原始碼入口（cubby-ui/tailwind.css）：index.css、theme.css、motion.css、components.css、components/
└── components.json             # 元件 manifest（由 src/components/meta/ 產生）
```

`package.json` 的 `exports`：`cubby-ui`（UMD + 型別 + style）、`cubby-ui/css`、`cubby-ui/css/min`、`cubby-ui/css/*`（分類）、`cubby-ui/tailwind.css`、`cubby-ui/js`、`cubby-ui/js/min`、`cubby-ui/esm`、`cubby-ui/esm/core`、`cubby-ui/esm/components/*`、`cubby-ui/components.json`。

CSS 建置細節（`scripts/build-css.mjs`）：分類包以 `@reference "tailwindcss"` 與 `@reference` theme.css 編譯（可 `@apply` token 但不重複輸出 token / preflight），因此 theme.css 使用 `@theme static`，`base.css` 輸出全部 token；元件 CSS 直接引用 Tailwind 色票變數時，fallback 要寫成與 v4 token 相同的值（例如 Rating 的 `var(--color-amber-400, oklch(…))`），分類包才會與完整包一致。Tailwind 對 `bg-primary/8` 這類半透明修飾會輸出 fallback 與 `@supports (color: color-mix(in lab, red, red))` 兩份，瀏覽器支援基準下 fallback 永遠不會生效，建置時以 `unwrapColorMixFallbacks()` 展開（約減少 14%）；壓縮由 lightningcss 依 `BROWSER_TARGETS` 執行。每個分類包只搭配 `base.css` 就要能用：元件樣式只寫在元件所屬分類的檔案（分類以 `src/components/meta` 為準；兩個分類的元件同款時各自定義，例如 Dropdown 與 Menubar 的項目），跨分類共用的 `@keyframes` 放 `motion.css`（進 base）。`tests/e2e/css-bundles.spec.ts` 驗證分類包與完整包樣式相同、每個選擇器都含所屬分類元件的 class、分類包用到的 keyframes 都在 base 或同一包內，以及展開邏輯與 Tailwind 入口可編譯。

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

Blade 元件由**元件規格**產生（`npm run build:blade` = `node scripts/spec/build.mjs --blade`），與文檔站的 Astro 元件同一份來源：`src/components/spec/*.spec.tsx` 以 `defineComponent()` 描述 props（`prop.enum / string / number / boolean / strings`、`required()`、`typed()`）與模板（TSX，`h` 建出 IR，不在執行期渲染），`src/spec/` 內 `emit-astro.ts` / `emit-blade.ts` 把 IR 翻譯成 `src/components/ui/*.astro` 與 `dist/laravel/components/cu/**`。詳細寫法與規則見 `agent-guide/component-spec.md`。產生 Blade 時一併以 `scripts/blade/generate-ai-docs.cjs` 輸出 `README.md`（敘述式 Blade 使用文件）與 `components.json`（props 含規格的 enum 值），供 AI Agent 在 Laravel 專案中使用。元件之間的引用（Date Picker 內的 Calendar）輸出為 `<x-cu.calendar :prop="…">`，只在文件的註冊方式（`Blade::anonymousComponentPath(base_path('node_modules/cubby-ui/dist/laravel/components'))`，不帶前綴）下解析，`view:cache` 會編譯每個元件，使用端註冊到 `components/cu` 並寫 `<x-cu::*>` 時會在 Date Picker 失敗，因此套件不支援 `<x-cu::*>`（`test:blade` 檢查每個元件引用都對應到存在的元件檔）。

互動元件 JS 原始碼為 ESM 模組：入口 `src/scripts/index.js`（登記全部元件、自動初始化、`data-cu-observe` 自動 `observe()`）、`src/scripts/components/index.js`（元件清單，依初始化順序）、`src/scripts/core/`（`component.js` 元件核心：`defineComponent` / `register` / `init(root?)` / `destroy` / `refresh` / `observe` / `unobserve` / `get` / `emit`；`public.js` 為 `cubby-ui/esm/core` 的匯出；`floating.js` 浮層 top layer 與定位；`menu.js` APG 選單鍵盤操作；`overlay.js` Dialog / Drawer / Alert Dialog 共用的 `defineOverlay()`；`utils.js` 通用 helper；`clipboard.js` Copy Button / Code Block 共用的剪貼簿寫入與複製狀態）、`src/scripts/components/*.js`（每元件一個模組，`export default defineComponent({ name, selector, events, legacyEvents?, listeners?, onInit?, setup(el, ctx) })`）、`src/scripts/data-attrs.js`（由 `data-attrs.json` 產生的 `DATA_ATTRS`）。核心依元件定義統一初始化與追蹤：`setup()` 每個元素只呼叫一次（實例存在 `el._cuInstances[name]`）；document 級監聽一律以 `ctx.on(type, handler)` 登記，只在實例被追蹤時派發，沒有元件用到的類型不會註冊；不屬於實例的 delegated 監聽（Copy Button、各 trigger、⌘K）寫在定義的 `listeners`；`destroy()` 呼叫各實例的 `suspend()` 並移除 document 監聽，再次 `init()` 時同一批元素以 `resume()` 恢復（元素自身的監聽不重綁）；`refresh()` / `observe()` 會停止追蹤已移除的元素；`init()` 遇到已初始化的元素會呼叫實例的 `update()`（Command Palette 用來重新同步項目）。事件以 `ctx.emit(type, detail)` 派發 `cu:<name>:<type>`（可冒泡、可取消），改名的事件在 `legacyEvents` 登記舊名稱、過渡期同時派發（`cu:multiselect:*`、`cu:sortable:change`）。浮層類元件的實例提供 `open()` / `close()` / `toggle()` / `isOpen()` 並派發 `open` / `close`。`scripts/build-js.mjs` 以 esbuild 打包成 `dist/core/cubby-ui.js`（UMD wrapper）與 `dist/esm/`（splitting，核心狀態只有一份），target 為 `BROWSER_TARGETS`（Baseline 2024）；文檔站的 `Layout.astro` / `ComponentPreview.astro` 以 `?url` 載入 UMD 產物，`astro.config.mjs` 的 `cubbyUiJsBundle` Vite plugin 於 dev / build 前先打包並在 dev 監看 `src/scripts/` 自動重建。共 43 個元件定義：Tabs（含 closable 與 `tabs-scroll`）、Dropdown、Dialog、Drawer、Alert Dialog、Toast（含 promise API）、Popover、Hover Card（JS 模式）、Menubar、Combobox、Multi Select、Number Input、Dropzone、Transfer List、Mobile Nav、Password Input、Segmented Control、Pin Input、Checkbox Group、Code Block、Copy Button、Carousel、Context Menu、Resizable Panels、Command Palette、Calendar、Date Picker、Color Picker、Toggle Group、Rating、Tag Input、Sortable List、Countdown、Image Compare、Speed Dial、Back to Top、Kanban、Tour、Input Clearable、Search Input 清除按鈕（`search-clear`）、Alert Expandable、Data Table Expandable。浮層（Dropdown、Menubar、Popover、Combobox、Multi Select、Date Picker、Hover Card）以 `core/floating.js` 的 `createFloating()` 放進 top layer（`popover="manual"`）並以 `position: fixed` 依 trigger 定位，空間不足時翻轉、超出視窗時位移，開啟期間捲動 / 縮放視窗，或 trigger / 面板尺寸改變（`ResizeObserver`）時更新；面板的 `data-cu-placement` 指定偏好位置，實際一側寫在 `data-cu-side`。Toast 內容使用 DOM API（`textContent` / `createElement`）建立，避免 innerHTML XSS 風險；自動消失時間預設 5000ms（`data-cu-toast-duration`），堆疊上限預設 5 則（`data-cu-toast-max`），容器由定義的 `onInit` 在每次整份文件 `init()` 時建立 / 補上語意。Combobox / Multi Select 搜尋預設即時過濾，可在根元素加 `data-cu-combobox-debounce` / `data-cu-multi-select-debounce`（毫秒）延遲過濾（清空查詢、方向鍵與 Enter 會立即套用待執行的過濾），實際套用的查詢改變時觸發 `cu:combobox:search` / `cu:multi-select:search`（`{ query }`）供串接遠端搜尋（Combobox 以 MutationObserver 監看清單子節點，初始化後替換的項目自動補 `role="option"` 並更新空狀態，文檔頁「Remote Search」為範例）；計時器由 `core/utils.js` 的 `createDebouncer()` 管理，實例 `suspend()` 時取消。

ARIA 無障礙支援：
- **Tabs** — `role="tablist/tab/tabpanel"`、`aria-selected`、`aria-controls` / `aria-labelledby` 雙向連結；APG 自動啟用：roving tabindex 只留選取中的 tab 為 Tab 停駐點，方向鍵移動並選取（頭尾循環、RTL 左右對調，清單以 column 排版時改用上 / 下，`aria-orientation` 依當下版面設定）、Home / End 第一個 / 最後一個，跳過 `disabled` / `aria-disabled` 的 tab；可關閉 tab 的 `[data-cu-tabs-close]` 為純滑鼠目標（JS 設 `aria-hidden`、移除 `role` / `tabindex`，tab 的子元素對輔助技術為 presentational，不可放可聚焦按鈕），鍵盤以 Delete / Backspace 關閉聚焦中的 tab（trigger 帶 `aria-keyshortcuts="Delete"`），焦點與選取移到後一個（無則前一個）tab
- **Dropdown** — APG Menu Button（`core/menu.js`）：trigger `aria-haspopup="menu"` / `aria-expanded` / `aria-controls`，選單 `role="menu"`（`tabindex="-1"`）、項目 `role="menuitem"`（作者寫的 `menuitemcheckbox` / `menuitemradio` 保留）且 `tabindex="-1"`、分隔線 `role="separator"`；Enter / Space / ↓ 開啟並聚焦第一項、↑ 最後一項，滑鼠開啟時焦點在選單本身；選單內 ↑ / ↓ 循環、Home / End、字元 typeahead（重複同一字元循環同字首），略過 `disabled` / `aria-disabled="true"`；Enter / Space 執行（非 `<button>` 項目由 JS 補 click），Escape 關閉並歸還焦點（`stopPropagation`，不會連帶關閉外層 Dialog），Tab 關閉；執行項目後關閉選單並歸還焦點，`menuitemcheckbox` / `menuitemradio` 與 `data-cu-menu-keep-open` 項目保持開啟；高亮 class `cu-dropdown-item-highlight` 與焦點同步
- **Menubar** — APG Menubar：根元素 `role="menubar"`、`cu-menubar-menu` 為 `role="none"`、trigger `role="menuitem"` + `aria-haspopup` / `aria-expanded` / `aria-controls`，roving tabindex 只留一個 trigger；← / →（RTL 對調）在 trigger 間循環（已有選單開啟時一併切換）、Home / End、↓ / Enter / Space 開啟並聚焦第一項、↑ 最後一項；選單內同 Dropdown，← / → 開啟相鄰選單；Escape 關閉並歸還焦點；開啟時滑鼠移到其他 trigger 會切換；派發 `cu:menubar:open` / `close`（`detail.menu`）
- **Hover Card**（JS 模式，`data-cu-hover-card`）— trigger 獲得焦點或指標移入後延遲開啟（`data-cu-hover-card-delay`，預設 200ms），指標離開 trigger 與卡片 100ms 後、失焦或 Escape 時關閉；純 CSS 模式以 `:hover` / `:focus-within` 顯示
- **Combobox / Multi Select** — `aria-haspopup="listbox"`、`aria-expanded`、`role="listbox"` / `role="option"`、`aria-selected`；APG combobox：搜尋框 `role="combobox"` + `aria-controls` / `aria-autocomplete="list"` / `aria-expanded="true"`，以 `aria-activedescendant` 指向鍵盤高亮項目（option id 自動產生；篩掉或關閉時清除；由 `core/utils.js` 的 `setupComboboxAria()` / `trackActiveDescendant()` 以 MutationObserver 同步高亮 class）；沒有搜尋框時 trigger 改為 `role="combobox"`（select-only combobox，button 角色不支援 `aria-activedescendant`）；combobox 不以內容命名，trigger 沒有 `aria-label` / `aria-labelledby` / 關聯 `<label>` / `title` 時，`setupComboboxAria()` 以 placeholder 文字補 `aria-label`（Combobox 只在 value 元素仍帶 `cu-combobox-trigger-placeholder` 時採用）。Multi Select 標籤移除按鈕 `aria-label` 預設 `Remove {label}`，可用根元素的 `data-cu-multi-select-remove-text` 覆寫；標籤容器與 trigger 為 `cu-multi-select-control` 內的兄弟元素（移除按鈕不可巢狀在 trigger `<button>` 內，舊結構於初始化時自動轉換），鍵盤移除後焦點移到下一個移除按鈕或 trigger；有搜尋框時 trigger 仍是 button，標籤遮住 placeholder 後以 `aria-labelledby` 指向 placeholder 保留名稱
- **Popover** — `aria-haspopup="dialog"`、`aria-expanded`、`aria-controls`
- **Dialog / Drawer** — `aria-labelledby` + `aria-describedby` 自動連結標題與描述元素；開啟時聚焦首個可互動元素（尊重 `[autofocus]`），關閉時焦點返回觸發按鈕
- **Alert Dialog** — `role="alertdialog"` + `aria-labelledby` + `aria-describedby`
- **Number Input** — `role="spinbutton"` + `aria-valuemin` / `aria-valuemax` / `aria-valuenow`
- **Context Menu** — 容器可聚焦（無 `tabindex` 時設 `0`），Shift+F10 / ContextMenu 鍵在聚焦元素上開啟；選單 `role="menu"`（取得焦點，`aria-activedescendant` 指向 `cu-dropdown-item-highlight`）、項目 `role="menuitem"`、分隔線 `role="separator"`；↑ / ↓ / Home / End 導航、Enter / Space 執行、Esc / Tab 關閉，`closeContextMenu()` 關閉時歸還焦點（document 級 handler 共用）
- **Image Compare** — 把手 `role="slider"`（`tabindex="0"`、`aria-valuenow` 0–100、`aria-valuetext` "N%"、`aria-orientation`），方向鍵 ±1、Page Up / Down ±10、Home / End；初始位置 `data-cu-image-compare-position`
- **Color Picker** — 飽和度面板與色相條為 `role="slider"`（面板 `aria-valuenow` 為飽和度、`aria-valuetext` 同時描述亮度），方向鍵 ±1（Shift ×10）、Page Up / Down ±10、Home / End；使用者改變顏色時派發 `cu:color-picker:change`（`{ value }`）
- **Mobile Nav** — `role="dialog"` + `aria-modal="true"` + `aria-label`、trigger 使用 `aria-expanded`
- **Command Palette** — `role="dialog"` 透過 `<dialog>` 元素、內建鍵盤搜尋/篩選（方向鍵與 Tab / Shift+Tab 循環結果、Enter 選取）；APG combobox + listbox：輸入框 `role="combobox"` + `aria-controls` / `aria-autocomplete="list"` / `aria-expanded="true"` / `aria-activedescendant`（選中項目），清單 `role="listbox"`、分組 `role="group"` + `aria-labelledby`（`cu-command-group-heading`）、項目 `role="option"` + `aria-selected`。項目可為 `<a href>`（`DocsSearch.astro`），Enter 仍對選中項目 `click()` 導航；項目每次即時查詢，清單 childList 變動時以 MutationObserver 重新套用 ARIA 與篩選，已初始化的 palette 再次 `init()` / `refresh()` 時由實例的 `update()` 重新同步
- **Date Picker** — APG Date Picker Dialog：trigger `aria-haspopup="dialog"` / `aria-expanded` / `aria-controls`，面板為非模態 `role="dialog"`（`aria-labelledby` 月份標題）；開啟時切到並聚焦選取日（無則今天，今天不在 min / max 範圍內時為範圍內第一個可選日期）。`aria-expanded` 在 document 級 Escape / 外部點擊關閉時同步
- **Rating** — APG Rating Radio Group：根元素 `role="radiogroup"`（名稱取自作者的 `aria-label` / `aria-labelledby`，預設 `Rating`），每顆星 `role="radio"` + `aria-checked`，roving tabindex 只留一個 Tab 停駐點（選取的星，未選取時為第一顆）；方向鍵移動並選取（頭尾循環、RTL 左右對調）、Home / End 第一顆 / 最後一顆、Space / Enter 選取。星星 `aria-label` 預設 `1 star` / `N stars`，可用根元素的 `data-cu-rating-star-text`（`{value}` 模板）覆寫，星星自帶的 `aria-label` 不會被覆寫；`cu-rating-readonly` 加 `aria-readonly`（保留 Tab 停駐點）、`cu-rating-disabled` 加 `aria-disabled`（移出 Tab 順序）。選擇 radio group 而非 slider：每顆星保有各自的點擊 / 觸控目標與名稱，觸控螢幕閱讀器可逐顆瀏覽。星數即 `[data-cu-rating-star]` 的數量（`data-cu-rating-max` 已移除）。以程式設定 `data-cu-rating-value` 或切換 `cu-rating-readonly` / `cu-rating-disabled` 時，根元素上的 MutationObserver 重新同步外觀、`aria-checked`、Tab 停駐點與 `aria-readonly` / `aria-disabled`（程式設值不派發 `cu:rating:change`）；forced colors 下星星以 `forced-color-adjust: none` 自選系統色，選取為實心 `Highlight`、未選取為空心外框。不需 JS 的表單寫法（radio）：每顆星為 `<label class="cu-rating-label">` 包住 visually hidden 的 `<input type="radio" class="cu-rating-input">`（同一 `name`、各自 `aria-label`）與星星 svg，根元素 `role="radiogroup"` + `aria-label`、不加 `data-cu-rating`；選取的星與其前面的星以 `:has()` 填滿、hover 預覽，鍵盤（Tab 停在選取的星、方向鍵切換）與表單送出由原生 radio group 提供，停用為每個 radio 加 `disabled`。Astro `Rating` 與 Blade `rating` 傳入 `name` 時輸出這種寫法：`value` 四捨五入為預設選取的星等、`disabled` 加在每個 radio、`readonly` 不適用，`starText`（Blade `star-text`）為星星名稱模板；沒有 `required` prop（render smoke test 會把 boolean prop 單獨切換並要求輸出不同，未傳 `name` 時它不會有作用），需要必填時直接寫 HTML。兩種模式的群組 `aria-label` 都可由使用者覆寫（Astro 先取出 `aria-label` 再展開 rest，Blade 以 `$attributes->merge()`），不會輸出兩個 `aria-label`。顏色由 `.cu-rating` 的 `--cu-rating-color` / `--cu-rating-color-hover` / `--cu-rating-color-empty` 決定，forced colors 只把這三個變數換成系統色，實心 / 空心依狀態規則設定的 `--cu-rating-star-fill`；`tests/e2e/rating.spec.ts` 的「radio 寫法」組驗證
- **Calendar** — 完整鍵盤導航（方向鍵切換日期、Home/End 跳至月首/月末）；APG grid：`[data-cu-calendar-grid]` 為 `role="grid"`（`aria-labelledby` 月份標題），每週一個 `cu-calendar-week`（`role="row"`，`col-span-full` + 7 欄，版面與原本相同），日期按鈕為 `role="gridcell"`，roving tabindex 只留一個 Tab 停駐點；日期按鈕 `aria-label` 為 `Intl.DateTimeFormat` 完整日期，月份標題也以同一語系格式化（語系：`data-cu-calendar-locale`（月曆或任一祖先）→ 最近祖先 `lang` → `en-US`，不跟瀏覽器語系，與預設英文星期列一致）；星期列為靜態標記，Astro `Calendar` / `DatePicker` 與 Blade `calendar` 以 `weekdays` prop（週日起 7 個字串）在地化，選取日 `aria-selected="true"`、今天 `aria-current="date"`

公開 API：
- `CubbyUI.init(root?)` — 初始化已登記的元件（整份文件或 root 內；自動在 DOMContentLoaded 執行，可重複呼叫）
- `CubbyUI.destroy()` — 停止所有追蹤（呼叫實例的 `suspend()`）、移除 document 級監聽、停止 `observe()`（SPA 路由切換前使用；`init()` 會重新登記同一批元素）
- `CubbyUI.refresh()` — 停止追蹤已移除的元素並重新執行 `init()`
- `CubbyUI.observe(root?)` / `CubbyUI.unobserve()` — 以 MutationObserver 監看 DOM：新增的元素自動 `init(node)`、移除的元素停止追蹤；`<script>` 或 `<html>` 帶 `data-cu-observe` 時載入即啟用
- `CubbyUI.get(el, name?)` — 元素上的元件實例（`setup()` 的回傳值）；浮層提供 `open` / `close` / `toggle` / `isOpen`，Tabs 提供 `select(value)`，Image Compare 提供 `setPosition`，Tour 提供 `start`
- `CubbyUI.register(...defs)` / `CubbyUI.defineComponent(def)` — 登記自訂元件（同一套生命週期）
- `CubbyUI.DATA_ATTRS` — 全部 `data-cu-*` 屬性名稱（也是 `cubby-ui` / `cubby-ui/esm` 的具名匯出）
- `cubby-ui/esm/core` — `defineComponent` / `register` / `init` / `destroy` / `refresh` / `observe` / `unobserve` / `get` / `emit`（不含元件、不自動初始化）；`cubby-ui/esm/components/<name>` 的 default export 為元件定義（`date-picker` 另匯出 `calendar`、`tabs` 另匯出 `tabsScroll`、`toast` 另匯出 `toastAPI`）
- `CubbyUI.toast.show({ title, description?, variant?, duration?, action? })` — 程式化建立 toast 通知，回傳 toast DOM 元素；`action: { label, onClick? }` 渲染 `cu-toast-action-btn`，點擊後呼叫 `onClick(event, toast)` 並關閉 toast（`onClick` 內 `event.preventDefault()` 可保留）
- `CubbyUI.toast.promise(promise, { loading, success, error })` — 顯示載入中 toast，Promise resolve 時更新為 success，reject 時更新為 error

`package.json` 的 `exports` 欄位中 `"style"` condition 非 Node.js 標準，但 Vite、Parcel 等打包工具支援。標準引入方式為 `import "cubby-ui/css"`。

## 新增互動元件

```js
// src/scripts/components/foo.js
import { defineComponent } from "../core/component.js";

export default defineComponent({
  name: "foo",                    // 事件為 cu:foo:<type>、CubbyUI.get(el, "foo")
  selector: "[data-cu-foo]",
  events: ["change"],             // 宣告會派發的事件（api-snapshot 收集）
  setup(el, ctx) {
    // 元素自身的監聽直接 addEventListener（元素移除即一併回收）
    // document 級監聽用 ctx.on("keydown", handler)：只在實例被追蹤時派發
    // 事件用 ctx.emit("change", detail)（冒泡、可取消，回傳 false 代表被 preventDefault）
    return {
      // 公開方法（open / close / toggle / isOpen …）
      suspend() {},               // destroy()：停止計時器、window 監聽
      resume() {},                // destroy() 後再 init()：恢復
      update() {},                // 已初始化的元素再次 init() 時
    };
  },
});
```

1. 加進 `src/scripts/components/index.js` 的 `components` 陣列（順序即初始化順序；依賴其他元件的放在後面）
2. 新的 `data-cu-*` 加進 `src/scripts/data-attrs.json`（`name` 常數名、`attr`、`group` 元件分組），`npm run meta:build`；`check:sync` 會雙向比對原始碼與清單
3. 型別：公開方法在 `cubby-ui.d.ts` 的實例型別補宣告、事件加進 `CubbyUIEvents`；ESM 按需引入的 `src/scripts/types/esm-component.d.ts` 補 `declare module`
4. 浮層用 `core/floating.js` 的 `createFloating()`，選單鍵盤用 `core/menu.js`，`<dialog>` 類用 `core/overlay.js` 的 `defineOverlay()`
5. 測試：`tests/e2e/fixtures/<name>.html`（只載入 `dist/`）+ `<name>.spec.ts`；`lifecycle.spec.ts` 的 destroy / init 循環、`examples.spec.ts` 的 `PROBES`
6. 改名事件時在 `legacyEvents` 登記舊名稱（過渡期同時派發），`cubby-ui.d.ts` 把舊名稱標為 `@deprecated`

## 互動 JS 型別檢查與 Lint

`src/scripts/` 的元件庫 JS 由 `tsconfig.scripts.json`（`allowJs` + `checkJs` + `noEmit`，`lib` 為 `es2022` + DOM）做型別檢查，`npm run type-check` 會在 `astro check` 之後執行；ESLint 由 `eslint.config.js` 設定。CI（`ci.yml`）在型別檢查之後跑 `npm run lint`。

- **型別收斂用 JSDoc**：DOM 查詢結果預設是 `Element`，需要 `.value` / `.style` / `.hidden` 等屬性時以 `/** @type {HTMLInputElement} */ (el.querySelector(...))` 轉型；`forEach` 回呼參數用行內註記 `function (/** @type {HTMLElement} */ el) {`；`e.target` 用 `/** @type {Element} */ (e.target).closest(...)`。語法以瀏覽器支援基準（Baseline 2024，ES2022）為準，一律 `const` / `let`（ESLint `no-var` / `prefer-const`）
- **expando 屬性**：元素上的自訂屬性（`_cuInstances`、`_cuTrigger`、`_cuSelectedDate` 等）宣告在 `src/scripts/globals.d.ts` 的 global augmentation；新增 expando 時一併登記。**不要**為此修改 `cubby-ui.d.ts`（它是對外公開的型別定義，會原樣複製到 `dist/`）
- **DOM 屬性給字串**：`input.value`、`textContent`、`setAttribute()` 指定數字時明確 `String(n)`（執行結果相同，型別檢查要求）
- **`@ts-ignore` / `@ts-expect-error`** 只在確實必要時使用並附理由（目前沒有任何一處）
- **打包產物**：esbuild 會保留 `/** @type */` 轉型註解（其餘 JSDoc 會移除），因此 `dist/core/cubby-ui.js` 會出現這些註解；`cubby-ui.min.js` 由 terser 移除，執行行為不受影響
- **ESLint 範圍**：`@eslint/js` recommended + `array-callback-return` / `no-eval` / `no-implied-eval` / `no-promise-executor-return` / `no-self-compare` / `no-template-curly-in-string` / `no-unmodified-loop-condition` / `no-unreachable-loop`、`no-var`、`prefer-const`；`no-unused-vars` 允許以 `_` 前綴忽略 catch 參數。`playground.js` 以 `sourceType: "script"` 檢查，`CubbyUI` 宣告為全域

## 格式化（Prettier）

- 版本鎖定（`prettier` / `prettier-plugin-astro` / `prettier-plugin-tailwindcss` 皆為 exact 版本），升級會改變輸出，需與重新格式化放在同一個 commit
- `.prettierignore` 排除：`*.md`、`llms.txt`、`.changeset/`（手寫排版）、`references/`、建置產物（`dist/`、`docs/`、`src/pages/zh-tw/`）、`package-lock.json`，以及 **`src/components/ui/`**：由元件規格產生（`spec:check` 逐字比對產生結果），格式由 `src/spec/emit-astro.ts` 決定；元件規格檔（`src/components/spec/`）照常由 Prettier 格式化
- 以 regex 讀原始碼的腳本不可假設引號風格：Prettier 會把 `ui.ts` / `cubby-ui.d.ts` 的單引號改為雙引號，`check-component-sync.cjs` 與 `tests/e2e/example-sources.ts` 的 regex 皆接受兩種引號
- 全專案格式化的 commit 登記在 `.git-blame-ignore-revs`；本機執行 `git config blame.ignoreRevsFile .git-blame-ignore-revs` 讓 `git blame` 略過（GitHub 介面會自動套用）
