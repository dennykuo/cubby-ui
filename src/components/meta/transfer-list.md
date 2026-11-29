---
{
  "name": "Transfer List",
  "category": "forms",
  "interactive": true,
  "cssClasses": {
    "base": "cu-transfer-list",
    "parts": [
      "cu-transfer-list-content",
      "cu-transfer-list-item",
      "cu-transfer-list-item-checked"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-transfer-list",
    "panel": "data-cu-transfer-panel",
    "toRight": "data-cu-transfer-to-right",
    "toLeft": "data-cu-transfer-to-left",
    "check": "data-cu-transfer-check",
    "checkAll": "data-cu-transfer-check-all",
    "count": "data-cu-transfer-count",
    "search": "data-cu-transfer-search",
    "value": "data-cu-value"
  },
  "notes": "data-cu-transfer-panel values: 'left' or 'right'. data-cu-transfer-check-all, count, search use 'left'/'right' values matching panel. Each item is a .cu-transfer-list-item (wrap the checkbox in <label>) inside .cu-transfer-list-content; both panels need a .cu-transfer-list-content so moved items have somewhere to go. Action buttons need type=\"button\" and an aria-label (they only contain an arrow icon). Astro <TransferListActions /> / Blade <x-cu.transfer-list.actions /> label them \"Move to selected\" / \"Move to available\"; localize with toRightLabel / toLeftLabel (Blade to-right-label / to-left-label).",
  "example": "<div class=\"cu-transfer-list\" data-cu-transfer-list><div class=\"cu-transfer-list-panel\" data-cu-transfer-panel=\"left\"><div class=\"cu-transfer-list-header\"><input type=\"checkbox\" class=\"cu-checkbox\" data-cu-transfer-check-all=\"left\" aria-label=\"Select all available\"><span class=\"cu-transfer-list-header-title\">Available</span><span class=\"cu-transfer-list-header-count\" data-cu-transfer-count=\"left\"></span></div><div class=\"cu-transfer-list-search\"><input class=\"cu-transfer-list-search-input\" data-cu-transfer-search=\"left\" placeholder=\"Search...\" aria-label=\"Search available\"></div><div class=\"cu-transfer-list-content\"><label class=\"cu-transfer-list-item\"><input type=\"checkbox\" class=\"cu-checkbox\" data-cu-transfer-check data-cu-value=\"react\"><span>React</span></label><label class=\"cu-transfer-list-item\"><input type=\"checkbox\" class=\"cu-checkbox\" data-cu-transfer-check data-cu-value=\"vue\"><span>Vue</span></label></div></div><div class=\"cu-transfer-list-actions\"><button type=\"button\" class=\"cu-transfer-list-actions-button\" data-cu-transfer-to-right aria-label=\"Move to selected\" disabled>→</button><button type=\"button\" class=\"cu-transfer-list-actions-button\" data-cu-transfer-to-left aria-label=\"Move to available\" disabled>←</button></div><div class=\"cu-transfer-list-panel\" data-cu-transfer-panel=\"right\"><div class=\"cu-transfer-list-header\"><input type=\"checkbox\" class=\"cu-checkbox\" data-cu-transfer-check-all=\"right\" aria-label=\"Select all selected\"><span class=\"cu-transfer-list-header-title\">Selected</span><span class=\"cu-transfer-list-header-count\" data-cu-transfer-count=\"right\"></span></div><div class=\"cu-transfer-list-search\"><input class=\"cu-transfer-list-search-input\" data-cu-transfer-search=\"right\" placeholder=\"Search...\" aria-label=\"Search selected\"></div><div class=\"cu-transfer-list-content\"></div></div></div>"
}
---
**Transfer List** ⚡ Interactive — move items between two lists
Classes: `cu-transfer-list`, `cu-transfer-list-panel`, `cu-transfer-list-header`, `cu-transfer-list-header-title`, `cu-transfer-list-header-count`, `cu-transfer-list-search`, `cu-transfer-list-search-input`, `cu-transfer-list-content`, `cu-transfer-list-item`, `cu-transfer-list-actions`, `cu-transfer-list-actions-button`
Each item must be a `.cu-transfer-list-item` inside `.cu-transfer-list-content`, and both panels need a `.cu-transfer-list-content` (moved items are appended there). Action buttons need `type="button"` and an `aria-label` (they only contain an arrow icon). Astro `<TransferListActions />` / Blade `<x-cu.transfer-list.actions />` label them "Move to selected" / "Move to available"; localize with `toRightLabel` / `toLeftLabel` (Blade `to-right-label="移到已選"` / `to-left-label="移回可選"`).
```html
<div class="cu-transfer-list" data-cu-transfer-list>
  <div class="cu-transfer-list-panel" data-cu-transfer-panel="left">
    <div class="cu-transfer-list-header">
      <input type="checkbox" class="cu-checkbox" data-cu-transfer-check-all="left" aria-label="Select all available">
      <span class="cu-transfer-list-header-title">Available</span>
      <span class="cu-transfer-list-header-count" data-cu-transfer-count="left"></span>
    </div>
    <div class="cu-transfer-list-search">
      <input class="cu-transfer-list-search-input" data-cu-transfer-search="left" placeholder="Search..." aria-label="Search available">
    </div>
    <div class="cu-transfer-list-content">
      <label class="cu-transfer-list-item">
        <input type="checkbox" class="cu-checkbox" data-cu-transfer-check data-cu-value="item1">
        <span>Item 1</span>
      </label>
      <label class="cu-transfer-list-item">
        <input type="checkbox" class="cu-checkbox" data-cu-transfer-check data-cu-value="item2">
        <span>Item 2</span>
      </label>
    </div>
  </div>
  <div class="cu-transfer-list-actions">
    <button type="button" class="cu-transfer-list-actions-button" data-cu-transfer-to-right aria-label="Move to selected" disabled>→</button>
    <button type="button" class="cu-transfer-list-actions-button" data-cu-transfer-to-left aria-label="Move to available" disabled>←</button>
  </div>
  <div class="cu-transfer-list-panel" data-cu-transfer-panel="right">
    <div class="cu-transfer-list-header">
      <input type="checkbox" class="cu-checkbox" data-cu-transfer-check-all="right" aria-label="Select all selected">
      <span class="cu-transfer-list-header-title">Selected</span>
      <span class="cu-transfer-list-header-count" data-cu-transfer-count="right"></span>
    </div>
    <div class="cu-transfer-list-search">
      <input class="cu-transfer-list-search-input" data-cu-transfer-search="right" placeholder="Search..." aria-label="Search selected">
    </div>
    <div class="cu-transfer-list-content"></div>
  </div>
</div>
```
