---
{
  "name": "Card",
  "category": "basic",
  "interactive": false,
  "cssClasses": {
    "base": "cu-card",
    "parts": [
      "cu-card-header",
      "cu-card-title",
      "cu-card-description",
      "cu-card-content",
      "cu-card-footer",
      "cu-card-horizontal-img",
      "cu-card-img-top"
    ],
    "variants": [
      "cu-card-horizontal"
    ],
    "modifiers": [
      "cu-card-hover",
      "cu-card-elevated",
      "cu-card-content-flush",
      "cu-card-selectable"
    ]
  },
  "notes": "cu-card-hover: opt-in hover shadow (not default). cu-card-elevated: shadow-md. cu-card-content-flush: p-0 for table-in-card.",
  "example": "<div class=\"cu-card\"><div class=\"cu-card-header\"><h3 class=\"cu-card-title\">Title</h3></div><div class=\"cu-card-content\">Content</div></div>"
}
---
**Card**
Sub-elements: `cu-card-header`, `cu-card-title`, `cu-card-description`, `cu-card-content`, `cu-card-footer`
Modifiers: `cu-card-hover` (opt-in hover shadow), `cu-card-elevated` (shadow-md), `cu-card-content-flush` (p-0 content)
Image: `cu-card-img-top` (top image with flush border radius)
Horizontal: `cu-card-horizontal` (flex-row layout), `cu-card-horizontal-img` (side image, w-48)
Selectable: `cu-card-selectable` (ring on checked state via `:has(input:checked)`)
```html
<div class="cu-card">
  <div class="cu-card-header">
    <h3 class="cu-card-title">Title</h3>
    <p class="cu-card-description">Description</p>
  </div>
  <div class="cu-card-content">Content</div>
  <div class="cu-card-footer">Footer</div>
</div>
```
