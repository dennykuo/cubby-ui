---
{
  "name": "Marquee",
  "category": "content",
  "interactive": false,
  "cssClasses": {
    "base": "cu-marquee",
    "parts": [
      "cu-marquee-content",
      "cu-marquee-item"
    ],
    "modifiers": [
      "cu-marquee-reverse",
      "cu-marquee-vertical",
      "cu-marquee-fade",
      "cu-marquee-pause-on-hover"
    ]
  },
  "notes": "Infinite scrolling content (logo walls, testimonials). Pure CSS animation, no JS needed. Duplicate cu-marquee-content (with aria-hidden) for seamless loop. Speed via --cu-marquee-duration CSS variable (default: 30s).",
  "example": "<div class=\"cu-marquee cu-marquee-fade\" style=\"--cu-marquee-duration: 20s;\"><div class=\"cu-marquee-content\"><span class=\"cu-marquee-item\">A</span><span class=\"cu-marquee-item\">B</span></div><div class=\"cu-marquee-content\" aria-hidden=\"true\"><span class=\"cu-marquee-item\">A</span><span class=\"cu-marquee-item\">B</span></div></div>"
}
---
**Marquee** — infinitely scrolling content (logo walls, testimonials). Pure CSS.
Classes: `cu-marquee`, `cu-marquee-content`, `cu-marquee-item`, `cu-marquee-reverse`, `cu-marquee-vertical`, `cu-marquee-fade`, `cu-marquee-pause-on-hover`
CSS Variable: `--cu-marquee-duration` (default: 30s)
```html
<div class="cu-marquee cu-marquee-fade" style="--cu-marquee-duration: 20s;">
  <div class="cu-marquee-content">
    <span class="cu-marquee-item px-8">Acme</span>
    <span class="cu-marquee-item px-8">Globex</span>
    <span class="cu-marquee-item px-8">Initech</span>
  </div>
  <div class="cu-marquee-content" aria-hidden="true">
    <span class="cu-marquee-item px-8">Acme</span>
    <span class="cu-marquee-item px-8">Globex</span>
    <span class="cu-marquee-item px-8">Initech</span>
  </div>
</div>
```
