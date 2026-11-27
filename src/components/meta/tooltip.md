---
{
  "name": "Tooltip",
  "category": "overlay",
  "interactive": false,
  "cssClasses": {
    "base": "cu-tooltip",
    "positions": [
      "cu-tooltip-top",
      "cu-tooltip-bottom",
      "cu-tooltip-left",
      "cu-tooltip-right"
    ]
  },
  "notes": "CSS-only, shown on hover. The text lives in the data-cu-tooltip attribute (drawn with ::after, so it is not exposed to assistive technology): give the trigger its own accessible name, e.g. aria-label on icon buttons. Default position is top.",
  "example": "<span class=\"cu-tooltip\" data-cu-tooltip=\"Tooltip text\"><button type=\"button\" class=\"cu-button cu-button-outline\">Hover</button></span>",
  "dataAttributes": {
    "data-cu-tooltip": "Tooltip text (rendered by CSS ::after)"
  }
}
---
**Tooltip** — CSS hover-triggered; text comes from `data-cu-tooltip`
Positions: `cu-tooltip-top` (default), `cu-tooltip-bottom`, `cu-tooltip-left`, `cu-tooltip-right`
```html
<span class="cu-tooltip" data-cu-tooltip="Tooltip text">
  <button type="button" class="cu-button cu-button-outline">Hover</button>
</span>
<span class="cu-tooltip cu-tooltip-bottom" data-cu-tooltip="Bold">
  <button type="button" class="cu-button cu-button-ghost cu-button-icon" aria-label="Bold">B</button>
</span>
```
