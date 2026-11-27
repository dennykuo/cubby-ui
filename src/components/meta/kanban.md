---
{
  "name": "Kanban",
  "category": "layout",
  "interactive": true,
  "cssClasses": {
    "base": "cu-kanban",
    "parts": [
      "cu-kanban-column",
      "cu-kanban-column-header",
      "cu-kanban-column-title",
      "cu-kanban-column-count",
      "cu-kanban-column-body",
      "cu-kanban-card",
      "cu-kanban-card-title",
      "cu-kanban-card-description",
      "cu-kanban-card-footer",
      "cu-kanban-card-tag",
      "cu-kanban-add",
      "cu-kanban-placeholder"
    ],
    "variants": [
      "cu-kanban-card-tag-primary",
      "cu-kanban-card-tag-success",
      "cu-kanban-card-tag-warning",
      "cu-kanban-card-tag-destructive",
      "cu-kanban-card-tag-info"
    ],
    "modifiers": [
      "cu-kanban-compact",
      "cu-kanban-card-dragging",
      "cu-kanban-column-body-dragover"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-kanban",
    "column": "data-cu-kanban-column",
    "columnBody": "data-cu-kanban-column-body",
    "card": "data-cu-kanban-card"
  },
  "notes": "Drag-and-drop kanban board. Cards move between columns via native HTML DnD. Auto-updates column counts. Fires cu:kanban:change event.",
  "example": "<div class=\"cu-kanban\" data-cu-kanban><div class=\"cu-kanban-column\" data-cu-kanban-column><div class=\"cu-kanban-column-header\"><span class=\"cu-kanban-column-title\">To Do</span><span class=\"cu-kanban-column-count\">2</span></div><div class=\"cu-kanban-column-body\" data-cu-kanban-column-body><div class=\"cu-kanban-card\" data-cu-kanban-card draggable=\"true\"><div class=\"cu-kanban-card-title\">Task</div></div></div></div></div>"
}
---
**Kanban** ⚡ Interactive — drag-and-drop board with columns and cards
Classes: `cu-kanban`, `cu-kanban-column`, `cu-kanban-column-header`, `cu-kanban-column-title`, `cu-kanban-column-count`, `cu-kanban-column-body`, `cu-kanban-card`, `cu-kanban-card-title`, `cu-kanban-card-description`, `cu-kanban-card-footer`, `cu-kanban-card-tag`, `cu-kanban-compact`, `cu-kanban-add`
Data: `data-cu-kanban`, `data-cu-kanban-column`, `data-cu-kanban-column-body`, `data-cu-kanban-card`
```html
<div class="cu-kanban" data-cu-kanban>
  <div class="cu-kanban-column" data-cu-kanban-column>
    <div class="cu-kanban-column-header">
      <span class="cu-kanban-column-title">To Do</span>
      <span class="cu-kanban-column-count">2</span>
    </div>
    <div class="cu-kanban-column-body" data-cu-kanban-column-body>
      <div class="cu-kanban-card" data-cu-kanban-card draggable="true">
        <div class="cu-kanban-card-title">Design mockups</div>
      </div>
    </div>
  </div>
</div>
```
