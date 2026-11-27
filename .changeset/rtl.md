---
"cubby-ui": minor
---

**支援由右至左（RTL）版面**：元件 CSS 的水平方向改用邏輯屬性（`margin-inline-start`、`padding-inline-end`、`inset-inline-start`、`border-inline-start` 等），在 `<html dir="rtl">`（或容器的 `dir`）下自動鏡像——例如輸入框的圖示與內距、關閉按鈕的位置、Blockquote 的線、Button Group / Input Group 的圓角、選單快捷鍵；可捲動 Tabs 的捲動按鈕、漸層與箭頭也依書寫方向配置與捲動。由左至右（LTR）的版面輸出不變。依位置命名的 class（`cu-drawer-left` / `right`、Toast 的位置 class、Tooltip 的 left / right）與由 JS 以座標計算位置的元件（Image Compare、Tour、Range、Toggle）維持實體方向；Timeline 的 alternating / horizontal 變體在 RTL 下暫不鏡像。文檔站的元件預覽新增 RTL 切換按鈕
