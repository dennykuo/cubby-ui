---
{
  "name": "Search Input",
  "category": "forms",
  "interactive": false,
  "cssClasses": {
    "base": "cu-input-search",
    "parts": [
      "cu-input-search-icon",
      "cu-input-search-field",
      "cu-input-search-clear"
    ]
  },
  "notes": "The wrapper cu-input-search positions the icon; the <input> gets cu-input-search-field. Optional clear button cu-input-search-clear (after the input) appears while the field has a value; clearing the value is up to your script (or use Input Clearable).",
  "example": "<div class=\"cu-input-search\"><svg class=\"cu-input-search-icon\" xmlns=\"http://www.w3.org/2000/svg\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/></svg><input type=\"search\" class=\"cu-input-search-field\" placeholder=\"Search...\" aria-label=\"Search\"></div>"
}
---
**Search Input**
```html
<div class="cu-input-search">
  <svg class="cu-input-search-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
  <input type="search" class="cu-input-search-field" placeholder="Search..." aria-label="Search">
</div>
```
