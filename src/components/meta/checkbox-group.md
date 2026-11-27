---
{
  "name": "Checkbox Group",
  "category": "forms",
  "interactive": true,
  "cssClasses": {
    "base": "cu-checkbox-group",
    "parts": [
      "cu-checkbox-group-label",
      "cu-checkbox-group-items",
      "cu-checkbox-group-selectall"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-checkbox-group",
    "selectAll": "data-cu-checkbox-group-selectall",
    "item": "data-cu-checkbox-group-item"
  },
  "notes": "Select-all checkbox automatically toggles all items. Supports indeterminate state when some items are checked. cu-checkbox-group-selectall adds bottom border separator.",
  "example": "<div class=\"cu-checkbox-group\" data-cu-checkbox-group><div class=\"cu-checkbox-group-label\">Options</div><div class=\"cu-checkbox-group-selectall\"><div class=\"cu-checkbox-wrapper\"><input type=\"checkbox\" id=\"opt-all\" class=\"cu-checkbox\" data-cu-checkbox-group-selectall><label for=\"opt-all\">Select all</label></div></div><div class=\"cu-checkbox-group-items\"><div class=\"cu-checkbox-wrapper\"><input type=\"checkbox\" id=\"opt-a\" class=\"cu-checkbox\" data-cu-checkbox-group-item><label for=\"opt-a\">Option A</label></div><div class=\"cu-checkbox-wrapper\"><input type=\"checkbox\" id=\"opt-b\" class=\"cu-checkbox\" data-cu-checkbox-group-item><label for=\"opt-b\">Option B</label></div></div></div>"
}
---
**Checkbox Group** ⚡ Interactive — group of checkboxes with optional select-all
Classes: `cu-checkbox-group` (container), `cu-checkbox-group-label` (group label), `cu-checkbox-group-items` (items container, indented), `cu-checkbox-group-selectall` (select-all wrapper with bottom border)
Data attributes: `data-cu-checkbox-group` (container), `data-cu-checkbox-group-selectall` (select-all checkbox), `data-cu-checkbox-group-item` (each item checkbox). Select-all toggles every enabled item and shows the indeterminate state when only some are checked.
```html
<div class="cu-checkbox-group" data-cu-checkbox-group>
  <span class="cu-checkbox-group-label">Interests</span>
  <div class="cu-checkbox-group-selectall">
    <div class="cu-checkbox-wrapper">
      <input type="checkbox" id="all" class="cu-checkbox" data-cu-checkbox-group-selectall>
      <label for="all">Select All</label>
    </div>
  </div>
  <div class="cu-checkbox-group-items">
    <div class="cu-checkbox-wrapper">
      <input type="checkbox" id="opt1" class="cu-checkbox" data-cu-checkbox-group-item>
      <label for="opt1">Option 1</label>
    </div>
    <div class="cu-checkbox-wrapper">
      <input type="checkbox" id="opt2" class="cu-checkbox" data-cu-checkbox-group-item>
      <label for="opt2">Option 2</label>
    </div>
  </div>
</div>
```
