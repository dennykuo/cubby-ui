---
{
  "name": "Page Header",
  "category": "layout",
  "interactive": false,
  "cssClasses": {
    "base": "cu-page-header",
    "parts": [
      "cu-page-header-content",
      "cu-page-header-title",
      "cu-page-header-description",
      "cu-page-header-actions"
    ],
    "variants": [
      "cu-page-header-bordered",
      "cu-page-header-centered"
    ]
  },
  "example": "<div class=\"cu-page-header\"><div class=\"cu-page-header-content\"><h1 class=\"cu-page-header-title\">Title</h1><p class=\"cu-page-header-description\">Desc</p></div><div class=\"cu-page-header-actions\"><button class=\"cu-button cu-button-default\">Action</button></div></div>"
}
---
**Page Header**
Bordered variant: add `cu-page-header-bordered` for a bottom border (opt-in).
Centered variant: add `cu-page-header-centered` for center-aligned layout (opt-in, ideal for marketing/landing pages).
```html
<div class="cu-page-header">
  <div class="cu-page-header-content">
    <h1 class="cu-page-header-title">Page Title</h1>
    <p class="cu-page-header-description">Description</p>
  </div>
  <div class="cu-page-header-actions">
    <button class="cu-button cu-button-default">Action</button>
  </div>
</div>
```
