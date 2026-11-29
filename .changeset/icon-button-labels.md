---
"cubby-ui": minor
---

**Number Input**、**Transfer List** Astro / Blade 的圖示按鈕加上 `aria-label`：Number Input 的遞減 / 遞增按鈕預設 "Decrease" / "Increase"，新增 `decrementLabel` / `incrementLabel` prop（Blade `decrement-label` / `increment-label`）；Transfer List Actions 的左右移動按鈕預設 "Move to selected" / "Move to available"，新增 `toRightLabel` / `toLeftLabel` prop（Blade `to-right-label` / `to-left-label`）。圖示加上 `aria-hidden="true"`。原本按鈕沒有無障礙名稱，螢幕閱讀器只會念出「按鈕」
