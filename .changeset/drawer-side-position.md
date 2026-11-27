---
"cubby-ui": patch
---

**Drawer** 修正 `cu-drawer-right` 顯示在畫面左側、`cu-drawer-bottom` 顯示在畫面上方的問題：`<dialog>` 的瀏覽器預設樣式帶 `inset-inline: 0` / `inset-block: 0`，固定寬高時另一側的定位被忽略。四個方向現在都明確把另一側設為 `auto`，在由右至左（`dir="rtl"`）的頁面上 `cu-drawer-left` 也不再跑到右邊
