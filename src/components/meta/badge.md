---
{
  "name": "Badge",
  "category": "basic",
  "interactive": false,
  "cssClasses": {
    "base": "cu-badge",
    "variants": [
      "cu-badge-default",
      "cu-badge-secondary",
      "cu-badge-destructive",
      "cu-badge-outline",
      "cu-badge-success",
      "cu-badge-warning",
      "cu-badge-info"
    ],
    "sizes": [
      "cu-badge-sm",
      "cu-badge-lg"
    ],
    "modifiers": [
      "cu-badge-dot-animated"
    ]
  },
  "notes": "In forced colors (Windows High Contrast) every badge keeps a border and solid variants render inverted, but the variant hue is lost; put the meaning in the badge text.",
  "example": "<span class=\"cu-badge cu-badge-success\">Active</span>"
}
---
**Badge**
Variants: `cu-badge-default`, `cu-badge-secondary`, `cu-badge-destructive`, `cu-badge-outline`, `cu-badge-success`, `cu-badge-warning`, `cu-badge-info`
Sizes: `cu-badge-sm`, `cu-badge-lg`
Dot animation: `cu-badge-dot-animated` (pulsing animation on dot indicator)
Forced colors (Windows High Contrast): every badge keeps a border and solid variants render inverted, but the variant hue is lost — put the meaning in the badge text ("Failed", not just a red badge).
```html
<span class="cu-badge cu-badge-default">New</span>
<span class="cu-badge cu-badge-success cu-badge-sm">Active</span>
```
