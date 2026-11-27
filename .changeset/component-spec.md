---
"cubby-ui": minor
---

**Laravel Blade 元件改由元件規格產生**，與 Astro 元件來自同一份來源（`src/components/spec/`），取代原本以 regex 從 Astro 反向轉換的產生器與 8 個手寫 override；每次建置都以相同取樣比對兩者的 HTML。因此 Blade 的輸出改為與 Astro 一致：

- 沒有傳入的選用 prop 不再輸出空屬性：Number Input 的 `min=""` / `max=""`、Dropzone 的 `accept=""`、Copy Button 的 `data-cu-copy=""` / `data-cu-copy-target=""`、Combobox / Multi Select / Command Palette 項目的 `data-cu-value=""`、Transfer List 各部件的 `data-cu-transfer-*=""`、Header Mobile Toggle 的 `data-cu-mobile-nav-trigger=""`、Date Picker 的 `class=""`
- Tabs Trigger 的 `aria-selected` 輸出 `"true"` / `"false"`（原本為 `"1"` / 空字串，螢幕閱讀器無法辨識）
- **行為改變** Breadcrumb、Pagination 的使用者 `class` 改加在清單（`<ol class="cu-breadcrumb">` / `<ul class="cu-pagination">`）上，與 Astro 相同（原本加在外層 `<nav>`）
- 外層元件轉傳 `null` 給有預設值的 prop 時改用預設值（與 Astro 的 undefined 相同）

同時修正 Astro 元件：**Textarea** 的預設內容（slot）原本被當成純文字輸出字面上的 `<slot />`，現在正確輸出；**Dropzone** `multiple={false}` 原本輸出 `multiple="false"`（瀏覽器仍視為可多選），現在不輸出；**Marquee**、**Resizable Panel** 使用者傳入的 `style` 原本被元件自身的 `style` 蓋掉，現在合併
