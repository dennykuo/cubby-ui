---
{
  "name": "Segmented Control",
  "category": "navigation",
  "interactive": true,
  "cssClasses": {
    "base": "cu-segmented",
    "parts": [
      "cu-segmented-item",
      "cu-segmented-input"
    ],
    "states": [
      "cu-segmented-item-active"
    ],
    "sizes": [
      "cu-segmented-sm",
      "cu-segmented-lg"
    ],
    "modifiers": [
      "cu-segmented-block"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-segmented"
  },
  "notes": "Two usage modes: (1) Button-based — toggle cu-segmented-item-active class via JS. (2) Radio-based — use hidden cu-segmented-input (radio) + cu-segmented-item (label); JS auto-toggles cu-segmented-item-active on change. cu-segmented-block makes items fill full width.",
  "example": "<div class=\"cu-segmented\" data-cu-segmented><input type=\"radio\" name=\"seg\" class=\"cu-segmented-input\" id=\"s1\" checked><label for=\"s1\" class=\"cu-segmented-item\">Day</label><input type=\"radio\" name=\"seg\" class=\"cu-segmented-input\" id=\"s2\"><label for=\"s2\" class=\"cu-segmented-item\">Week</label></div>"
}
---
**Segmented Control** ⚡ Interactive
Active: `cu-segmented-item-active`
Sizes: `cu-segmented-sm`; full-width: add `cu-segmented-block`
Data: `data-cu-segmented` (on the container — JS moves `cu-segmented-item-active` on click). Radio mode: hidden `cu-segmented-input` radios, each followed by a `<label class="cu-segmented-item" for="...">` (the label must point at its radio, otherwise clicking it does nothing).
```html
<div class="cu-segmented" data-cu-segmented>
  <button type="button" class="cu-segmented-item cu-segmented-item-active">Day</button>
  <button type="button" class="cu-segmented-item">Week</button>
  <button type="button" class="cu-segmented-item">Month</button>
</div>

<!-- Radio mode (form value, arrow-key navigation) -->
<div class="cu-segmented" data-cu-segmented>
  <input type="radio" name="view" value="list" id="view-list" class="cu-segmented-input" checked>
  <label for="view-list" class="cu-segmented-item">List</label>
  <input type="radio" name="view" value="grid" id="view-grid" class="cu-segmented-input">
  <label for="view-grid" class="cu-segmented-item">Grid</label>
</div>
```
