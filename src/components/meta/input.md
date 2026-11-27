---
{
  "name": "Input",
  "category": "forms",
  "interactive": false,
  "cssClasses": {
    "base": "cu-input",
    "sizes": [
      "cu-input-sm",
      "cu-input-lg"
    ],
    "validation": [
      "cu-input-error",
      "cu-input-success"
    ],
    "modifiers": [
      "cu-input-clearable"
    ],
    "parts": [
      "cu-input-clear"
    ]
  },
  "dataAttributes": {
    "clearable": "data-cu-input-clearable",
    "clear": "data-cu-input-clear"
  },
  "example": "<input type=\"text\" class=\"cu-input\" placeholder=\"Enter text\">"
}
---
**Input**
Sizes: `cu-input-sm`, `cu-input-lg`
Validation: `cu-input-error`, `cu-input-success`
Clearable: `cu-input-clearable` (extra right padding for clear button), `cu-input-clear` (clear button)
Data attributes: `data-cu-input-clearable` (on container), `data-cu-input-clear` (on clear button; shown only while the input has a value)
```html
<input type="text" class="cu-input" placeholder="Placeholder">
<input type="text" class="cu-input cu-input-error" placeholder="Error state">

<!-- Clearable -->
<div class="cu-input-icon-wrapper" data-cu-input-clearable>
  <input type="text" class="cu-input cu-input-clearable" placeholder="Type to search..." aria-label="Search">
  <button type="button" class="cu-input-clear" data-cu-input-clear aria-label="Clear"><svg aria-hidden="true"><!-- x icon --></svg></button>
</div>
```
