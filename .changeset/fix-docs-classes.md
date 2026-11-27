---
"cubby-ui": patch
---

**修正**：可捲動 Tabs（`cu-tabs-list-scrollable`）的分頁列原本會撐到內容寬度而無法捲動，現在限制在容器內並可用左右按鈕捲動；Back to Top 的 `cu-back-to-top-left`（Astro / Blade 的 `left` prop）原本沒有樣式，現在會放在起始側角落。`components.json` / `llms.txt` 修正引用了不存在 class 的範例：Search Input 與 Filter Bar 改為 `cu-input-search` / `cu-input-search-field`、File Input 改為 `cu-input-file`、Paragraph 改為 `cu-p` / `cu-p-lead`、Tooltip 改為 `data-cu-tooltip` 屬性寫法、Avatar 的尺寸為 `sm` / `md` / `lg`（沒有 `xl`，且需要明確指定）
