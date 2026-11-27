---
{
  "name": "Aspect Ratio",
  "category": "layout",
  "interactive": false,
  "cssClasses": {
    "base": "cu-aspect-ratio",
    "ratios": [
      "cu-aspect-ratio-16/9",
      "cu-aspect-ratio-4/3",
      "cu-aspect-ratio-1/1",
      "cu-aspect-ratio-21/9",
      "cu-aspect-ratio-3/2",
      "cu-aspect-ratio-2/3",
      "cu-aspect-ratio-9/16",
      "cu-aspect-ratio-3/4",
      "cu-aspect-ratio-5/4"
    ]
  },
  "notes": "Children are absolutely positioned to fill the container. Always combine base + one ratio class. Child elements get object-cover by default.",
  "example": "<div class=\"cu-aspect-ratio cu-aspect-ratio-16/9\"><img src=\"photo.jpg\" alt=\"Photo\"></div>"
}
---
**Aspect Ratio** — constrains child content to a specific aspect ratio
Classes: `cu-aspect-ratio` (container, relative + overflow-hidden), `cu-aspect-ratio-16/9`, `cu-aspect-ratio-4/3`, `cu-aspect-ratio-1/1`, `cu-aspect-ratio-21/9`, `cu-aspect-ratio-3/2`, `cu-aspect-ratio-2/3`, `cu-aspect-ratio-9/16`, `cu-aspect-ratio-3/4`, `cu-aspect-ratio-5/4`
Child elements are stretched to fill via absolute positioning + `object-cover`.
```html
<div class="cu-aspect-ratio cu-aspect-ratio-16/9">
  <img src="photo.jpg" alt="Landscape">
</div>
```
