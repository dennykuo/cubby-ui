---
"cubby-ui": minor
---

**破壞性變更** 宣告瀏覽器支援基準為 Baseline 2024（Chrome / Edge 120+、Firefox 121+、Safari 17.2+，見 README「瀏覽器支援」）：`cubby-ui.js` 改依此基準輸出（esbuild target 由 `es2015` 改為對應的瀏覽器版本），原始碼改用 `const` / `let`。CSS 原本就依賴 `:has()`、`@starting-style` 等同期功能，實際可用的瀏覽器範圍不變；仍需支援更舊瀏覽器的專案請自行以 Babel 等工具轉譯 `cubby-ui.js`。互動元件 E2E 另在 Firefox 與 WebKit 執行
