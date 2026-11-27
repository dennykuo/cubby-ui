---
{
  "name": "Toggle Group",
  "category": "forms",
  "interactive": true,
  "cssClasses": {
    "base": "cu-toggle-group",
    "parts": [
      "cu-toggle-group-item",
      "cu-toggle-group-item-active"
    ],
    "variants": [
      "cu-toggle-group-outline",
      "cu-toggle-group-multiple"
    ],
    "sizes": [
      "cu-toggle-group-sm",
      "cu-toggle-group-lg"
    ],
    "modifiers": [
      "cu-toggle-group-block"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-toggle-group",
    "multiple": "data-cu-toggle-group-multiple"
  },
  "notes": "Switchable button group. Single selection by default; add data-cu-toggle-group-multiple for multi-select. Outline variant for bordered style. Fires cu:toggle-group:change event.",
  "example": "<div class=\"cu-toggle-group\" data-cu-toggle-group><button type=\"button\" class=\"cu-toggle-group-item cu-toggle-group-item-active\">A</button><button type=\"button\" class=\"cu-toggle-group-item\">B</button></div>"
}
---
**Toggle Group** — switchable button group (single or multiple selection)
Classes: `cu-toggle-group`, `cu-toggle-group-item`, `cu-toggle-group-item-active`, `cu-toggle-group-outline`, `cu-toggle-group-multiple`, `cu-toggle-group-sm`, `cu-toggle-group-lg`, `cu-toggle-group-block`
Data: `data-cu-toggle-group`, `data-cu-toggle-group-multiple`
```html
<div class="cu-toggle-group" data-cu-toggle-group>
  <button type="button" class="cu-toggle-group-item cu-toggle-group-item-active">List</button>
  <button type="button" class="cu-toggle-group-item">Grid</button>
  <button type="button" class="cu-toggle-group-item">Board</button>
</div>

<!-- Multiple selection -->
<div class="cu-toggle-group cu-toggle-group-multiple" data-cu-toggle-group data-cu-toggle-group-multiple>
  <button type="button" class="cu-toggle-group-item cu-toggle-group-item-active">Bold</button>
  <button type="button" class="cu-toggle-group-item">Italic</button>
</div>
```
