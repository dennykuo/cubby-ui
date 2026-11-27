---
{
  "name": "Table",
  "category": "dataDisplay",
  "interactive": false,
  "cssClasses": {
    "base": "cu-table",
    "wrapper": "cu-table-wrapper",
    "modifiers": [
      "cu-table-stacked"
    ]
  },
  "notes": "Wrap table in cu-table-wrapper for overflow handling. Add cu-table-stacked for mobile card layout (requires data-label on each td).",
  "example": "<div class=\"cu-table-wrapper\"><table class=\"cu-table\"><thead><tr><th>Name</th></tr></thead><tbody><tr><td>Row</td></tr></tbody></table></div>"
}
---
**Table**
Responsive: Add `cu-table-stacked` to wrapper + `data-label` on each `<td>` for mobile card layout (≤640px).
```html
<div class="cu-table-wrapper">
  <table class="cu-table">
    <thead><tr><th>Name</th></tr></thead>
    <tbody><tr><td data-label="Name">Row</td></tr></tbody>
  </table>
</div>
```
