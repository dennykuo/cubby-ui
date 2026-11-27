---
{
  "name": "Pagination",
  "category": "navigation",
  "interactive": false,
  "cssClasses": {
    "base": "cu-pagination",
    "parts": [
      "cu-pagination-item",
      "cu-pagination-prev",
      "cu-pagination-next",
      "cu-pagination-ellipsis"
    ],
    "states": [
      "cu-pagination-item-active"
    ]
  },
  "example": "<nav class=\"cu-pagination\"><a href=\"#\" class=\"cu-pagination-prev\">Prev</a><a href=\"#\" class=\"cu-pagination-item cu-pagination-item-active\">1</a><a href=\"#\" class=\"cu-pagination-item\">2</a><a href=\"#\" class=\"cu-pagination-next\">Next</a></nav>"
}
---
**Pagination**
Active: `cu-pagination-item-active`
```html
<nav class="cu-pagination">
  <a href="#" class="cu-pagination-prev">Previous</a>
  <a href="#" class="cu-pagination-item cu-pagination-item-active">1</a>
  <a href="#" class="cu-pagination-item">2</a>
  <span class="cu-pagination-ellipsis">…</span>
  <a href="#" class="cu-pagination-next">Next</a>
</nav>
```
