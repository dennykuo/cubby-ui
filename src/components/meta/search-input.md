---
{
  "name": "Search Input",
  "category": "forms",
  "interactive": true,
  "cssClasses": {
    "base": "cu-input-search",
    "parts": [
      "cu-input-search-icon",
      "cu-input-search-field",
      "cu-input-search-clear"
    ]
  },
  "dataAttributes": {
    "clear": "data-cu-search-clear"
  },
  "notes": "The wrapper cu-input-search positions the icon; the <input> gets cu-input-search-field. Optional clear button cu-input-search-clear (after the input, with data-cu-search-clear and an aria-label) appears while the field has a value — visibility is pure CSS (:not(:placeholder-shown)), so give the input a placeholder; while hidden it is visibility: hidden, so it is out of the Tab order and cannot be clicked. cubby-ui.js handles the click: it empties the field, returns focus to it and dispatches a bubbling input event; disabled or read-only fields are left untouched. Astro <SearchInput clearable /> and Blade <x-cu.search-input clearable /> render the button; localize its aria-label with clearLabel / Blade clear-label (default \"Clear search\").",
  "example": "<div class=\"cu-input-search\"><svg class=\"cu-input-search-icon\" xmlns=\"http://www.w3.org/2000/svg\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/></svg><input type=\"search\" class=\"cu-input-search-field\" placeholder=\"Search...\" aria-label=\"Search\"><button type=\"button\" class=\"cu-input-search-clear\" data-cu-search-clear aria-label=\"Clear search\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/></svg></button></div>"
}
---
**Search Input** ⚡ Interactive (clear button) — search field with an embedded icon
Classes: `cu-input-search` (container), `cu-input-search-icon`, `cu-input-search-field`, `cu-input-search-clear` (optional clear button, shown while the field has a value; hidden and out of the Tab order while empty)
Data attributes: `data-cu-search-clear` (on the clear button; clears the field, returns focus and dispatches `input`)
Astro `<SearchInput clearable />` / Blade `<x-cu.search-input clearable />` render the clear button; localize its `aria-label` with `clearLabel` / Blade `clear-label="清除搜尋"` (default "Clear search").
```html
<div class="cu-input-search">
  <svg class="cu-input-search-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
  <input type="search" class="cu-input-search-field" placeholder="Search..." aria-label="Search">
</div>

<!-- Clearable -->
<div class="cu-input-search">
  <svg class="cu-input-search-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
  <input type="search" class="cu-input-search-field" placeholder="Search..." aria-label="Search">
  <button type="button" class="cu-input-search-clear" data-cu-search-clear aria-label="Clear search"><svg aria-hidden="true"><!-- x icon --></svg></button>
</div>
```
