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
  "notes": "CSS-only, shown on hover and while keyboard focus is on the trigger (:focus-visible on the cu-tooltip element or an element inside it). Mouse clicks do not keep it open, so the tip does not stay stuck after the pointer leaves a clicked button. Wrap a focusable trigger (button, link) so keyboard users can reach it. The text lives in the data-cu-tooltip attribute (drawn with ::after, so it is not exposed to assistive technology): give the trigger its own accessible name, e.g. aria-label on icon buttons. Default position is top; left / right are physical sides and do not flip in RTL.",
  "example": "<span class=\"cu-tooltip\" data-cu-tooltip=\"Tooltip text\"><button type=\"button\" class=\"cu-button cu-button-outline\">Hover</button></span>",
  "dataAttributes": {
    "data-cu-tooltip": "Tooltip text (rendered by CSS ::after)"
  }
}
---
**Tooltip** — CSS-only, shown on hover and on keyboard focus (`:focus-visible`); text comes from `data-cu-tooltip`, so the trigger needs its own accessible name
Positions: `cu-tooltip-top` (default), `cu-tooltip-bottom`, `cu-tooltip-left`, `cu-tooltip-right`
```html
<span class="cu-tooltip" data-cu-tooltip="Tooltip text">
  <button type="button" class="cu-button cu-button-outline">Hover</button>
</span>
<span class="cu-tooltip cu-tooltip-bottom" data-cu-tooltip="Bold">
  <button type="button" class="cu-button cu-button-ghost cu-button-icon" aria-label="Bold">B</button>
</span>
```
