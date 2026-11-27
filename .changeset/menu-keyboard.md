---
"cubby-ui": minor
---

**Dropdown / Menubar** 依 WAI-ARIA APG 支援鍵盤與螢幕閱讀器：選單開啟後焦點移到項目上（項目 `tabindex="-1"`，不在 Tab 順序中），↑ / ↓ 循環、Home / End、字元 typeahead，略過 `disabled` / `aria-disabled="true"` 的項目，Escape 關閉並把焦點還給 trigger，Tab 關閉。Dropdown trigger 以 Enter / Space / ↓ 開啟時聚焦第一個項目、↑ 聚焦最後一個（滑鼠開啟時焦點在選單本身），並加上 `aria-controls`。Menubar 加上 `role="menubar"` / `menuitem` / `menu` / `separator`，trigger 採 roving tabindex（只有一個 Tab 停駐點），← / → 在選單間移動（開啟中時一併切換選單），↓ / ↑ 開啟並聚焦第一 / 最後一個項目，選單內 ← / → 開啟相鄰選單。**行為改變**：執行項目（點擊、Enter、Space）後關閉選單並把焦點還給 trigger，原本選單會保持開啟；需要保持開啟的項目（例如勾選類）加上 `data-cu-menu-keep-open`
