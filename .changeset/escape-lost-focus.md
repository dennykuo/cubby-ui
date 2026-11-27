---
"cubby-ui": patch
---

**Combobox / Multi Select / Date Picker** 按 Esc 關閉時，若焦點已遺失（落在 `<body>`）也會回到 trigger：Safari 點擊按鈕不會讓按鈕取得焦點（例如 Date Picker 的上 / 下個月），原本關閉後鍵盤焦點會回到頁首
