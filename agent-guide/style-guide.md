# Style Guide

- 風格簡約細緻、優雅，避免庸俗高亮度的元素和顏色
- 使用淺色陰影營造深淺層次
- 適度使用圓角營造柔和感
- 表單元素使用 `appearance-none` 搭配自訂樣式，避免瀏覽器原生呆板感
- Checkbox 使用 SVG checkmark（`::before` + `mask`，顏色取 `--color-primary-foreground` 以跟隨主題；`:indeterminate` 顯示橫線；forced colors 改用 `CanvasText`），Radio 使用粗 border 內圓點，Toggle 使用純 CSS hidden checkbox + sibling selector
- 所有文字輸入框（Input、Textarea、Select、Search Input）帶有 `hover:border` 微互動
- Range slider 的 thumb 帶有 hover 光暈效果
- 美學參考：
  - [shadcn ui](https://shadcn.github.io/shadcn-ui)
  - [flowbite](https://flowbite.com)
  - [flyonui](https://flyonui.com)
