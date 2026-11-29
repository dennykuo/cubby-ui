---
"cubby-ui": minor
---

**CSS 分包與 Tailwind 入口**：新增 `cubby-ui/css/base`（preflight、設計 token、焦點樣式、reduced motion、跨分類共用的動畫）與 10 個分類包 `cubby-ui/css/<分類>`（typography、basic、forms、data-display、feedback、overlay、navigation、content、layout、ai），只需要部分元件時可按需引入，`cubby-ui/css` 完整包不變。Tailwind CSS v4 專案可改為 `@import "cubby-ui/tailwind.css"`，以自己的 `@theme` 覆寫設計 token，不需要再複製 `src/styles/`。完整包移除了 Tailwind 為 `color-mix()` 產生的相容備援區塊（支援基準內的瀏覽器都支援 `color-mix()`）並改以 lightningcss 壓縮：`cubby-ui.min.css` 由 355 KB（gzip 34 KB）降為約 313 KB（gzip 29 KB）
