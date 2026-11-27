---
"cubby-ui": minor
---

**互動 JS 核心** 改為元件自我註冊：每個互動元件以 `defineComponent({ name, selector, setup(el, ctx) })` 定義，核心統一負責初始化、追蹤、document 級事件、`destroy()` / `refresh()`。新增公開 API：

- `CubbyUI.observe(root?)` / `CubbyUI.unobserve()`：監看 DOM 變動，新增的元件自動初始化、移除的元件自動停止追蹤（Livewire、HTMX、Turbo 等不必再手動呼叫 `refresh()`）；`<script>` 或 `<html>` 加上 `data-cu-observe` 即在載入時啟用
- `CubbyUI.get(el, name?)`：取得元素上的元件實例，浮層類元件（Dropdown、Popover、Combobox、Multi Select、Date Picker、Dialog、Drawer、Alert Dialog、Context Menu、Command Palette、Mobile Nav、Speed Dial）提供 `open()` / `close()` / `isOpen()`，Tabs 提供 `select(value)`
- `CubbyUI.register(...defs)` / `CubbyUI.defineComponent(def)`：登記自訂元件，與內建元件共用生命週期
- `CubbyUI.init(root?)` 可只初始化指定範圍
- **按需引入（ESM）**：`cubby-ui/esm`（全量 + 自動初始化）、`cubby-ui/esm/core`（只有核心，不自動初始化）、`cubby-ui/esm/components/<name>`（單一元件定義，例如 `register(dropdown); init();`），附型別

行為改變：Dialog / Drawer / Alert Dialog / Command Palette / Toast 的 trigger 改為 document 級 delegated click，之後動態加入的 trigger 不需重新 `init()`；`destroy()` 之後這些 trigger 與其他 document 級操作一樣停止作用，直到再次 `init()`。沒有用到的 document 級監聽（例如頁面上沒有右鍵選單時的 contextmenu / scroll）不再註冊
