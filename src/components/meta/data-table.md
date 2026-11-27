---
{
  "name": "Data Table",
  "category": "dataDisplay",
  "interactive": false,
  "cssClasses": {
    "base": "cu-data-table",
    "parts": [
      "cu-data-table-check",
      "cu-data-table-toolbar",
      "cu-data-table-head-sortable",
      "cu-data-table-info",
      "cu-data-table-expand-trigger",
      "cu-data-table-expanded-row",
      "cu-data-table-expanded-content"
    ],
    "states": [
      "cu-data-table-head-sorted-asc",
      "cu-data-table-head-sorted-desc",
      "cu-data-table-row-selected"
    ],
    "modifiers": [
      "cu-data-table-striped"
    ]
  },
  "dataAttributes": {
    "expandable": "data-cu-data-table-expandable",
    "expandRow": "data-cu-expand-row"
  },
  "notes": "Enhanced table with sorting, filtering, row selection. cu-data-table-striped adds alternating row backgrounds. Expandable rows via data-cu-data-table-expandable on container and data-cu-expand-row on trigger buttons.",
  "example": "<div class=\"cu-data-table\"><div class=\"cu-table-wrapper\"><table class=\"cu-table\"><thead><tr><th>Name</th></tr></thead><tbody><tr><td>Row</td></tr></tbody></table></div></div>"
}
---
**Data Table** — `cu-data-table`, `cu-data-table-check`, `cu-data-table-toolbar`, `cu-data-table-head-sortable`, `cu-data-table-head-sorted-asc/desc`, `cu-data-table-row-selected`, `cu-data-table-striped`, `cu-data-table-info`. Enhanced table with sorting, filtering, row selection. `cu-data-table-check` centers checkbox in narrow column.
Expandable rows: `cu-data-table-expand-trigger` (row expand/collapse trigger), `cu-data-table-expanded-row` (active parent row state), `cu-data-table-expanded-content` (expanded content area)
Data attributes: `data-cu-data-table-expandable` (on table container), `data-cu-expand-row` (on expand trigger; toggles the `<tr>` immediately after the trigger's row)
Sorting, filtering and row selection are styling only (`cu-data-table-head-sorted-asc/desc`, `cu-data-table-row-selected`) — cubby-ui.js does not sort or select rows; wire them up in your own code.
```html
<div class="cu-data-table cu-data-table-striped">
  <div class="cu-table-wrapper">
    <table class="cu-table">
      <thead><tr><th class="cu-table-head cu-data-table-head-sortable">Name</th></tr></thead>
      <tbody><tr><td class="cu-table-cell">Row</td></tr></tbody>
    </table>
  </div>
</div>

<!-- Expandable rows -->
<div class="cu-data-table" data-cu-data-table-expandable>
  <div class="cu-table-wrapper">
    <table class="cu-table">
      <tbody>
        <tr>
          <td class="cu-table-cell">
            <button type="button" class="cu-data-table-expand-trigger" data-cu-expand-row aria-expanded="false" aria-label="Show details"><svg aria-hidden="true"><!-- chevron --></svg></button>
          </td>
          <td class="cu-table-cell">#1001</td>
        </tr>
        <tr hidden>
          <td colspan="2" class="cu-data-table-expanded-content">Order details…</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
```
