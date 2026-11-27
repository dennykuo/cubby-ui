---
{
  "name": "Filter Bar",
  "category": "layout",
  "interactive": false,
  "cssClasses": {
    "base": "cu-filter-bar",
    "parts": [
      "cu-filter-bar-inner",
      "cu-filter-bar-search",
      "cu-filter-bar-filters"
    ]
  },
  "example": "<div class=\"cu-filter-bar\"><div class=\"cu-filter-bar-inner\"><div class=\"cu-filter-bar-search\"><!-- search --></div><div class=\"cu-filter-bar-filters\"><!-- filters --></div></div></div>"
}
---
**Filter Bar**
```html
<div class="cu-filter-bar">
  <div class="cu-filter-bar-inner">
    <div class="cu-filter-bar-search">
      <div class="cu-input-search">
        <svg class="cu-input-search-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <input type="search" class="cu-input-search-field" placeholder="Search..." aria-label="Search">
      </div>
    </div>
    <div class="cu-filter-bar-filters">
      <!-- filter dropdowns, buttons -->
    </div>
  </div>
</div>
```
