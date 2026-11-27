---
"cubby-ui": minor
---

**Hover Card** 純 CSS 寫法改為滑鼠移入或鍵盤焦點進入（`:focus-within`）時都會顯示，原本鍵盤使用者看不到。新增 JS 模式：根元素加上 `data-cu-hover-card`，面板在 top layer 定位（不被 `overflow` 裁切、空間不足時翻轉），滑鼠移入或聚焦 trigger 後延遲 `data-cu-hover-card-delay`（預設 200ms）開啟，指標離開 trigger 與面板、失焦或按 Escape 時關閉；trigger 為 `data-cu-hover-card-trigger`（預設為面板以外的第一個子元素），派發 `cu:hover-card:open` / `cu:hover-card:close`
