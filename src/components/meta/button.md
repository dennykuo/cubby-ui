---
{
  "name": "Button",
  "category": "basic",
  "interactive": false,
  "cssClasses": {
    "base": "cu-button",
    "variants": [
      "cu-button-default",
      "cu-button-destructive",
      "cu-button-outline",
      "cu-button-ghost",
      "cu-button-link"
    ],
    "sizes": [
      "cu-button-sm",
      "cu-button-lg"
    ],
    "modifiers": [
      "cu-button-icon",
      "cu-button-icon-sm",
      "cu-button-icon-xs",
      "cu-button-block",
      "cu-button-block-sm"
    ]
  },
  "notes": "Always combine base + one variant class. Icon buttons: combine cu-button + cu-button-ghost + cu-button-icon. Add hover shadow for solid variants.",
  "example": "<button class=\"cu-button cu-button-default\">Button</button>"
}
---
**Button**
Base: `cu-button`
Variants: `cu-button-default` (solid primary), `cu-button-destructive`, `cu-button-outline`, `cu-button-ghost`, `cu-button-link`
Sizes: `cu-button-sm`, `cu-button-lg`
Icon buttons: `cu-button-icon` (h-9 w-9), `cu-button-icon-sm` (h-8 w-8), `cu-button-icon-xs` (h-7 w-7)
Block: `cu-button-block` (always full-width), `cu-button-block-sm` (full-width on mobile, auto on sm+)
```html
<button class="cu-button cu-button-default">Button</button>
<button class="cu-button cu-button-outline cu-button-sm">Small Outline</button>
<button class="cu-button cu-button-ghost cu-button-icon" aria-label="Settings"><!-- icon svg --></button>
```
