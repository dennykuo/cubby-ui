---
{
  "name": "Carousel",
  "category": "content",
  "interactive": true,
  "cssClasses": {
    "base": "cu-carousel",
    "parts": [
      "cu-carousel-viewport",
      "cu-carousel-slide",
      "cu-carousel-prev",
      "cu-carousel-next",
      "cu-carousel-dots",
      "cu-carousel-dot"
    ],
    "states": [
      "cu-carousel-dot-active"
    ],
    "modifiers": [
      "cu-carousel-multi-2",
      "cu-carousel-multi-3",
      "cu-carousel-nav-outside"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-carousel",
    "viewport": "data-cu-carousel-viewport",
    "slide": "data-cu-carousel-slide",
    "prev": "data-cu-carousel-prev",
    "next": "data-cu-carousel-next",
    "dot": "data-cu-carousel-dot"
  },
  "notes": "Uses CSS scroll-snap for smooth slide transitions. Prev/next buttons auto-disable at edges. cu-carousel-multi-2 / cu-carousel-multi-3 show 2 or 3 slides at a time. Dots auto-sync with scroll position. Respects prefers-reduced-motion.",
  "example": "<div class=\"cu-carousel\" data-cu-carousel><div class=\"cu-carousel-viewport\" data-cu-carousel-viewport><div class=\"cu-carousel-slide\" data-cu-carousel-slide>Slide 1</div><div class=\"cu-carousel-slide\" data-cu-carousel-slide>Slide 2</div></div><button class=\"cu-carousel-prev\" data-cu-carousel-prev>&#8249;</button><button class=\"cu-carousel-next\" data-cu-carousel-next>&#8250;</button><div class=\"cu-carousel-dots\"><button class=\"cu-carousel-dot cu-carousel-dot-active\" data-cu-carousel-dot></button><button class=\"cu-carousel-dot\" data-cu-carousel-dot></button></div></div>"
}
---
**Carousel** ⚡ Interactive — horizontal slide carousel with snap scrolling
Classes: `cu-carousel` (container), `cu-carousel-viewport` (scroll container, snap-x), `cu-carousel-slide` (each slide, snap-start), `cu-carousel-multi-2` / `cu-carousel-multi-3` (show 2 or 3 slides at a time, add on carousel container), `cu-carousel-nav-outside` (place arrows outside viewport, add on carousel container), `cu-carousel-prev` / `cu-carousel-next` (arrow buttons, absolute center-y), `cu-carousel-dots` (dot indicators container), `cu-carousel-dot` (individual dot), `cu-carousel-dot-active` (active dot, primary color)
Data attributes (all required for JS — without `data-cu-carousel-viewport` / `data-cu-carousel-slide` the carousel is not initialized): `data-cu-carousel` (container), `data-cu-carousel-viewport`, `data-cu-carousel-slide`, `data-cu-carousel-prev`, `data-cu-carousel-next`, `data-cu-carousel-dot`
```html
<div class="cu-carousel" data-cu-carousel>
  <div class="cu-carousel-viewport" data-cu-carousel-viewport>
    <div class="cu-carousel-slide" data-cu-carousel-slide>Slide 1</div>
    <div class="cu-carousel-slide" data-cu-carousel-slide>Slide 2</div>
    <div class="cu-carousel-slide" data-cu-carousel-slide>Slide 3</div>
  </div>
  <button type="button" class="cu-carousel-prev" data-cu-carousel-prev aria-label="Previous">‹</button>
  <button type="button" class="cu-carousel-next" data-cu-carousel-next aria-label="Next">›</button>
  <div class="cu-carousel-dots">
    <button type="button" class="cu-carousel-dot cu-carousel-dot-active" data-cu-carousel-dot aria-label="Slide 1"></button>
    <button type="button" class="cu-carousel-dot" data-cu-carousel-dot aria-label="Slide 2"></button>
    <button type="button" class="cu-carousel-dot" data-cu-carousel-dot aria-label="Slide 3"></button>
  </div>
</div>
```
