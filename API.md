# Cubby UI 公開介面契約

這份文件定義哪些介面屬於「公開、穩定」，以及它們如何演進。實際清單由 `npm run api:snapshot` 產生在 [`api-snapshot.json`](./api-snapshot.json)，CI 以 `npm run api:check` 確認快照與程式一致。

## 公開介面

| 類別 | 範圍 | 來源 |
|------|------|------|
| CSS class | 所有 `cu-*` class（含變體、尺寸、子元件、狀態、修飾 class） | `src/styles/components/*.css` |
| CSS 變數 | 設計 token（`--color-*`、`--radius-*`、`--font-sans`，含 `.dark` 覆寫）與元件的 `--cu-*` 自訂屬性 | `src/styles/theme.css`、元件 CSS |
| `data-*` 屬性 | 互動元件使用的全部 `data-cu-*`（含 JS 設定的狀態屬性，例如 `data-cu-open`、`data-cu-side`） | `src/scripts/data-attrs.json`（`DATA_ATTRS`） |
| 事件 | `cu:<元件>:<事件>`，名稱、是否冒泡（一律冒泡、可取消）與 `detail` 結構 | 互動元件定義的 `events`；型別見 `cubby-ui.d.ts` 的 `CubbyUIEvents` |
| JS API | `CubbyUI.*`（`init` / `destroy` / `refresh` / `observe` / `unobserve` / `get` / `register` / `defineComponent` / `toast` / `DATA_ATTRS`）、`cubby-ui/esm/core` 的匯出、元件實例方法（`open` / `close` / `toggle` / `isOpen`、Tabs 的 `select`） | `src/scripts/index.js`、`src/scripts/core/public.js` |
| 套件進入點 | `package.json` 的 `exports`（`cubby-ui`、`cubby-ui/css`、`cubby-ui/css/*`、`cubby-ui/tailwind.css`、`cubby-ui/js`、`cubby-ui/esm*`、`cubby-ui/components.json`） | `package.json` |
| Laravel Blade | `<x-cu.*>` 元件名稱、props（名稱、型別、預設值）、具名 slot | 元件規格 `src/components/spec/` |
| 標記結構 | 文件與範例中的必要結構（例如 Dropdown 的 trigger / content 關係、Toggle 的 input 與軌道相鄰） | 文檔站、`components.json` 的 `example`、`llms.txt` |

不屬於公開介面（可隨時調整）：元素上的 `_cu*` 屬性、`core/` 內部模組（`core/public.js` 以外）、`--tw-*` 變數、元件 JS 產生的暫時 class 以外的實作細節、Astro 元件（`src/components/ui/` 只供文檔站使用，未出貨）、文檔站本身。

## 版本與棄用政策

- 版本號遵循 SemVer，由 Changesets 決定。**1.0 之前**：新功能與行為改變為 minor、修正為 patch；破壞性變更也是 minor，但 changeset 開頭必須標註 **破壞性變更**。**1.0 之後**：破壞性變更只出現在 major。
- **改名或移除**公開介面前，至少保留一個 minor 版本的過渡期：舊名稱與新名稱同時可用（例如 `cu:multiselect:change` 與 `cu:multi-select:change` 同時派發、`cubby-ui.d.ts` 標為 `@deprecated`），changeset 標註 **棄用**，下一個以上的版本才移除並標註 **破壞性變更**。
- 純新增（新 class、新屬性、新事件、新 prop）不需要過渡期，只需要更新快照與文件。
- 行為改變（例如執行選單項目後關閉選單）即使介面名稱不變，changeset 也要標註 **行為改變** 並說明舊行為的替代做法。

## 變更公開介面的流程

1. 修改程式後執行 `npm run api:snapshot`，檢查 `api-snapshot.json` 的差異是否都是預期的
2. 快照有項目被移除（移除、改名或 Blade prop 的型別 / 預設值改變）時，`.changeset/` 內必須有標註「破壞性變更」或「棄用」的 changeset，否則 `api:snapshot` 會拒絕更新、CI 的 `api:check` 會失敗
3. 同步更新文件：`src/components/meta/`（產生 `components.json` / `llms.txt`）、文檔站頁面、`cubby-ui.d.ts`

## 1.0 的進入條件

依 [`references/PLAN-4.md`](./references/PLAN-4.md)：

- 浮層定位改用 Popover API（#1）、JS 核心改為元件自我註冊（#2）、元件規格取代 Blade 轉換器（#3）、Dropdown / Menubar 的鍵盤與螢幕閱讀器支援（#7）、事件命名統一（#8）、名稱與發布方式定案（#12）——皆已完成
- 公開介面快照與 `api:check` 已在 CI 執行（本文件）
- 過渡期中的舊名稱（`cu:multiselect:*`、`cu:sortable:change`）在 1.0 移除

剩下的是維護者的決定：確認上述舊名稱的使用者都已遷移後，以一個標註 **破壞性變更** 的 changeset 移除舊名稱並發布 1.0。
