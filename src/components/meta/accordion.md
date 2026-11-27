---
{
  "name": "Accordion",
  "category": "dataDisplay",
  "interactive": false,
  "cssClasses": {
    "base": "cu-accordion",
    "parts": [
      "cu-accordion-item",
      "cu-accordion-trigger",
      "cu-accordion-content"
    ],
    "variants": [
      "cu-accordion-bordered"
    ]
  },
  "notes": "CSS-driven via native <details> open attribute. No JS needed. Bordered variant adds individual borders per item.",
  "example": "<div class=\"cu-accordion\"><details class=\"cu-accordion-item\"><summary class=\"cu-accordion-trigger\">Title</summary><div class=\"cu-accordion-content\">Content</div></details></div>"
}
---
**Accordion** ⚡ CSS-driven (open/close via HTML `open` attribute on `<details>`)
Classes: `cu-accordion`, `cu-accordion-item`, `cu-accordion-trigger`, `cu-accordion-content`, `cu-accordion-bordered`
```html
<div class="cu-accordion">
  <details class="cu-accordion-item">
    <summary class="cu-accordion-trigger">Section Title</summary>
    <div class="cu-accordion-content">Content here</div>
  </details>
</div>
```
Bordered variant — each item has its own border:
```html
<div class="cu-accordion cu-accordion-bordered">
  <details class="cu-accordion-item">
    <summary class="cu-accordion-trigger">Section Title</summary>
    <div class="cu-accordion-content">Content here</div>
  </details>
</div>
```
