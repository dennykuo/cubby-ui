---
{
  "name": "Back to Top",
  "category": "navigation",
  "interactive": true,
  "cssClasses": {
    "base": "cu-back-to-top",
    "variants": [
      "cu-back-to-top-primary"
    ],
    "sizes": [
      "cu-back-to-top-sm",
      "cu-back-to-top-lg"
    ],
    "modifiers": [
      "cu-back-to-top-left"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-back-to-top",
    "threshold": "data-cu-back-to-top-threshold"
  },
  "notes": "Scroll-to-top button. Auto shows/hides based on scroll position. Default threshold: 300px, customizable via data-cu-back-to-top-threshold. Smooth scrolls to top on click. Sits in the bottom inline-end corner (bottom-right in LTR); cu-back-to-top-left moves it to the inline-start corner (bottom-left in LTR, bottom-right in RTL).",
  "example": "<button class=\"cu-back-to-top\" data-cu-back-to-top data-cu-back-to-top-threshold=\"300\">↑</button>"
}
---
**Back to Top** — scroll-to-top button that appears after scrolling
Classes: `cu-back-to-top`, `cu-back-to-top-primary`, `cu-back-to-top-sm`, `cu-back-to-top-lg`
Visible state (JS-toggled): `cu-back-to-top-visible` class or `data-cu-visible` attribute
Data: `data-cu-back-to-top`, `data-cu-back-to-top-threshold="300"`
```html
<button class="cu-back-to-top" data-cu-back-to-top data-cu-back-to-top-threshold="300" aria-label="Back to top">
  <svg><!-- chevron up --></svg>
</button>
```
