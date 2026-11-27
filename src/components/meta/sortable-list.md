---
{
  "name": "Sortable List",
  "category": "dataDisplay",
  "interactive": true,
  "cssClasses": {
    "base": "cu-sortable-list",
    "parts": [
      "cu-sortable-item",
      "cu-sortable-handle",
      "cu-sortable-content",
      "cu-sortable-placeholder"
    ],
    "variants": [
      "cu-sortable-list-bordered",
      "cu-sortable-list-compact"
    ],
    "modifiers": [
      "cu-sortable-item-dragging",
      "cu-sortable-item-disabled"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-sortable-list",
    "item": "data-cu-sortable-item",
    "handle": "data-cu-sortable-handle"
  },
  "notes": "Drag-and-drop reorderable list using native HTML Drag and Drop API. Items must have draggable=\"true\". Fires cu:sortable-list:change event with new order. Disabled items via cu-sortable-item-disabled. (The legacy name cu:sortable:change is still dispatched alongside until 1.0.)",
  "example": "<div class=\"cu-sortable-list\" data-cu-sortable-list><div class=\"cu-sortable-item\" data-cu-sortable-item draggable=\"true\"><span class=\"cu-sortable-handle\" data-cu-sortable-handle>⠿</span><div class=\"cu-sortable-content\">Item</div></div></div>"
}
---
**Sortable List** — drag-and-drop reorderable list
Classes: `cu-sortable-list`, `cu-sortable-item`, `cu-sortable-handle`, `cu-sortable-content`, `cu-sortable-placeholder`, `cu-sortable-item-dragging`, `cu-sortable-item-disabled`
Variants: `cu-sortable-list-bordered` (shared border), `cu-sortable-list-compact` (tighter spacing), `cu-sortable-list-card` (elevated card style with shadow), `cu-sortable-list-ghost` (no border, hover-only background), `cu-sortable-list-striped` (alternating row backgrounds), `cu-sortable-list-numbered` (auto counter badges via CSS counter)
Data: `data-cu-sortable-list`, `data-cu-sortable-item`, `data-cu-sortable-handle`
```html
<div class="cu-sortable-list" data-cu-sortable-list>
  <div class="cu-sortable-item" data-cu-sortable-item draggable="true">
    <span class="cu-sortable-handle" data-cu-sortable-handle>⠿</span>
    <div class="cu-sortable-content">Item 1</div>
  </div>
  <div class="cu-sortable-item" data-cu-sortable-item draggable="true">
    <span class="cu-sortable-handle" data-cu-sortable-handle>⠿</span>
    <div class="cu-sortable-content">Item 2</div>
  </div>
</div>
```
