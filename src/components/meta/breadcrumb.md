---
{
  "name": "Breadcrumb",
  "category": "navigation",
  "interactive": false,
  "cssClasses": {
    "base": "cu-breadcrumb",
    "parts": [
      "cu-breadcrumb-item",
      "cu-breadcrumb-link",
      "cu-breadcrumb-separator",
      "cu-breadcrumb-current",
      "cu-breadcrumb-ellipsis"
    ]
  },
  "example": "<nav class=\"cu-breadcrumb\"><ol><li class=\"cu-breadcrumb-item\"><a class=\"cu-breadcrumb-link\" href=\"/\">Home</a></li><li class=\"cu-breadcrumb-separator\">/</li><li class=\"cu-breadcrumb-item\"><span class=\"cu-breadcrumb-current\">Page</span></li></ol></nav>"
}
---
**Breadcrumb**
Collapsed items: `cu-breadcrumb-ellipsis` (clickable ellipsis for collapsed breadcrumb items)
```html
<nav class="cu-breadcrumb">
  <ol>
    <li class="cu-breadcrumb-item">
      <a href="/" class="cu-breadcrumb-link">Home</a>
    </li>
    <li class="cu-breadcrumb-separator">/</li>
    <li class="cu-breadcrumb-item">
      <span class="cu-breadcrumb-current">Current Page</span>
    </li>
  </ol>
</nav>
```
