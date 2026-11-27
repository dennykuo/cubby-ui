---
{
  "name": "Resizable Panels",
  "category": "layout",
  "interactive": true,
  "cssClasses": {
    "base": "cu-resizable",
    "parts": [
      "cu-resizable-panel",
      "cu-resizable-handle"
    ],
    "modifiers": [
      "cu-resizable-vertical"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-resizable",
    "panel": "data-cu-resizable-panel",
    "handle": "data-cu-resizable-handle",
    "minSize": "data-cu-min-size",
    "maxSize": "data-cu-max-size",
    "resizing": "data-cu-resizing"
  },
  "notes": "Drag-to-resize panel layout. Default is horizontal (col-resize); add cu-resizable-vertical for vertical (row-resize). Panel sizes controlled via flex-grow, auto-distributed equally on init. Handles support mouse, touch, and keyboard (arrow keys, step=5). Min/max constraints via data-cu-min-size / data-cu-max-size (percentage values). data-cu-resizing attribute set on handle during active drag.",
  "example": "<div class=\"cu-resizable\" data-cu-resizable><div class=\"cu-resizable-panel\" data-cu-resizable-panel data-cu-min-size=\"20\">Left</div><div class=\"cu-resizable-handle\" data-cu-resizable-handle tabindex=\"0\"></div><div class=\"cu-resizable-panel\" data-cu-resizable-panel>Right</div></div>"
}
---
**Resizable Panels** ⚡ Interactive — draggable split pane layout
Classes: `cu-resizable` (container, flex row), `cu-resizable-vertical` (vertical split, flex-col), `cu-resizable-panel` (flex-grow panel, proportional sizing), `cu-resizable-handle` (drag handle, 6px wide/tall, col-resize/row-resize cursor, grip indicator via `::after`)
Handle states: `data-cu-resizing` attribute applied during drag (stronger highlight).
Panel constraints: `data-cu-min-size` / `data-cu-max-size` (percentage).
Data attributes: `data-cu-resizable`, `data-cu-resizable-panel`, `data-cu-resizable-handle`
```html
<div class="cu-resizable" data-cu-resizable>
  <div class="cu-resizable-panel" data-cu-resizable-panel style="flex-grow: 50">
    Left panel
  </div>
  <div class="cu-resizable-handle" data-cu-resizable-handle role="separator" tabindex="0"></div>
  <div class="cu-resizable-panel" data-cu-resizable-panel style="flex-grow: 50">
    Right panel
  </div>
</div>

<!-- Vertical split -->
<div class="cu-resizable cu-resizable-vertical" data-cu-resizable>
  <div class="cu-resizable-panel" data-cu-resizable-panel style="flex-grow: 70">Top</div>
  <div class="cu-resizable-handle" data-cu-resizable-handle role="separator" tabindex="0"></div>
  <div class="cu-resizable-panel" data-cu-resizable-panel style="flex-grow: 30">Bottom</div>
</div>
```
