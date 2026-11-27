---
{
  "name": "Setting Item",
  "category": "dataDisplay",
  "interactive": false,
  "cssClasses": {
    "base": "cu-setting-item",
    "parts": [
      "cu-setting-item-content",
      "cu-setting-item-label",
      "cu-setting-item-description",
      "cu-setting-item-action",
      "cu-setting-item-icon"
    ]
  },
  "example": "<div class=\"cu-setting-item\"><div class=\"cu-setting-item-content\"><div class=\"cu-setting-item-label\">Setting</div><div class=\"cu-setting-item-description\">Description</div></div><div class=\"cu-setting-item-action\"><!-- control --></div></div>"
}
---
**Setting Item** — `cu-setting-item`, `cu-setting-item-content`, `cu-setting-item-label`, `cu-setting-item-description`, `cu-setting-item-action`, `cu-setting-item-icon`. `cu-setting-item-icon` adds a leading icon container (rounded, muted background).
```html
<div class="cu-setting-item">
  <div class="cu-setting-item-content">
    <p class="cu-setting-item-label">Setting Name</p>
    <p class="cu-setting-item-description">Description text</p>
  </div>
  <div class="cu-setting-item-action"><!-- toggle, button, select --></div>
</div>
```
