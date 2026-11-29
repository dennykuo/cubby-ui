---
"cubby-ui": patch
---

**Search Input** 輸入框為空時，清除按鈕（`cu-input-search-clear`）改為 `visibility: hidden`：原本只是透明（`opacity: 0`），鍵盤仍會 Tab 到看不見的按鈕、也點得到。顯示時機與淡入淡出不變
