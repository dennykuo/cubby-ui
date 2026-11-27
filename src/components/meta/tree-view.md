---
{
  "name": "Tree View",
  "category": "dataDisplay",
  "interactive": false,
  "cssClasses": {
    "base": "cu-tree",
    "parts": [
      "cu-tree-item",
      "cu-tree-trigger",
      "cu-tree-trigger-icon",
      "cu-tree-content",
      "cu-tree-leaf"
    ],
    "modifiers": [
      "cu-tree-leaf-active",
      "cu-tree-relaxed"
    ]
  },
  "notes": "Uses native <details>/<summary> for expand/collapse. cu-tree-leaf-active highlights the selected node. cu-tree-relaxed adds slightly more spacing between items and within nodes.",
  "example": "<div class=\"cu-tree\"><details class=\"cu-tree-item\"><summary class=\"cu-tree-trigger\">Folder</summary><div class=\"cu-tree-content\"><div class=\"cu-tree-leaf\">file.txt</div></div></details></div>"
}
---
**Tree View** — `cu-tree`, `cu-tree-item` (`<details>`), `cu-tree-trigger` (`<summary>`), `cu-tree-trigger-icon`, `cu-tree-content`, `cu-tree-leaf`, `cu-tree-leaf-active`, `cu-tree-relaxed`. Uses native `<details>`/`<summary>` for expand/collapse. `cu-tree-relaxed` adds slightly more spacing between items and within nodes.
```html
<div class="cu-tree">
  <details class="cu-tree-item">
    <summary class="cu-tree-trigger">
      <svg class="cu-tree-trigger-icon">...</svg>
      Folder
    </summary>
    <div class="cu-tree-content">
      <div class="cu-tree-leaf">File.txt</div>
      <div class="cu-tree-leaf cu-tree-leaf-active">Active Item</div>
    </div>
  </details>
</div>
```
