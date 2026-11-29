---
"cubby-ui": minor
---

**Tooltip** 鍵盤焦點落在 trigger 上時也會顯示（`:focus-visible`，trigger 可為 `cu-tooltip` 內的元素或 `cu-tooltip` 本身），原本只在滑鼠移入時顯示，鍵盤使用者看不到。刻意不用 Hover Card 的 `:focus-within`：滑鼠點擊按鈕也會讓按鈕取得焦點，提示會在指標移開後卡在畫面上。**行為改變**：以鍵盤移動焦點（或鍵盤操作後以程式聚焦，例如 Dialog 關閉時焦點回到 trigger）時會出現提示；需要維持只在滑鼠移入時顯示，在自己的 CSS 把 `.cu-tooltip:focus-visible` 與 `.cu-tooltip:has(:focus-visible)` 的 `::before` / `::after` 設回 `visibility: hidden; opacity: 0`。提示文字由 CSS 繪製、輔助技術讀不到，trigger 仍需自帶無障礙名稱（例如圖示按鈕的 `aria-label`）
