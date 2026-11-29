---
"cubby-ui": minor
---

**浮層定位**：Dropdown、Menubar、Popover、Combobox、Multi Select、Date Picker 的面板改以 Popover API（`popover="manual"`）放進 top layer，並依 trigger 位置以 `position: fixed` 定位——不再被祖先的 `overflow` 裁切（例如表格列的操作選單、可捲動 Dialog 內的 Combobox），下方空間不足時翻到上方、超出視窗左右邊緣時位移貼齊，捲動、縮放視窗，或 trigger / 面板尺寸改變時（例如 Multi Select 標籤換行使外框變高）跟著重新定位。實際使用的一側寫在面板的 `data-cu-side`；面板可加 `data-cu-placement`（`top` / `bottom` / `top-end` / `bottom-end` / `top-start` / `bottom-start`）指定偏好位置與對齊，原本以 `cu-*-content-top` 指定上方的寫法沿用。Combobox / Multi Select 的選項清單寬度跟隨 trigger。不支援 Popover API 的環境維持原本的 absolute 定位。自訂過 `.cu-*-content` 定位（`top` / `left` / `margin`）的專案請改用 `data-cu-placement`
