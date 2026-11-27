---
{
  "name": "Spinner",
  "category": "feedback",
  "interactive": false,
  "cssClasses": {
    "base": "cu-spinner",
    "sizes": [
      "cu-spinner-sm",
      "cu-spinner-md",
      "cu-spinner-lg"
    ],
    "colors": [
      "cu-spinner-primary",
      "cu-spinner-secondary",
      "cu-spinner-destructive",
      "cu-spinner-success",
      "cu-spinner-warning",
      "cu-spinner-info",
      "cu-spinner-muted"
    ]
  },
  "notes": "Default size determined by font-size context. cu-spinner-lg uses thicker border (border-[3px]). Color classes set text-color which drives border-current.",
  "example": "<div class=\"cu-spinner cu-spinner-md cu-spinner-primary\"></div>"
}
---
**Spinner**
Sizes: `cu-spinner-sm` (16px), `cu-spinner-md` (24px), `cu-spinner-lg` (32px, thicker border)
Colors: `cu-spinner-primary`, `cu-spinner-secondary`, `cu-spinner-destructive`, `cu-spinner-success`, `cu-spinner-warning`, `cu-spinner-info`, `cu-spinner-muted`
```html
<div class="cu-spinner cu-spinner-md"></div>
<div class="cu-spinner cu-spinner-lg cu-spinner-primary"></div>
```
