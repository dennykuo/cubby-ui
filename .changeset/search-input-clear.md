---
"cubby-ui": patch
---

**Search Input** 清除按鈕（`data-cu-search-clear`，Astro / Blade 的 `clearable` 輸出）改由 cubby-ui.js 處理：點擊後清空輸入框、焦點回到輸入框並派發冒泡的 `input` 事件，停用或唯讀的輸入框不會被清除。原本清除行為只寫在文檔頁，只載入套件的頁面點了沒反應；按鈕顯示與否仍由 CSS（`:not(:placeholder-shown)`）決定。ESM 按需引入為 `cubby-ui/esm/components/search-clear`
