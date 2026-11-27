---
{
  "name": "Select",
  "category": "forms",
  "interactive": false,
  "cssClasses": {
    "base": "cu-select",
    "wrapper": "cu-select-wrapper",
    "size-sm": "cu-select-sm"
  },
  "notes": "REQUIRED: wrap <select class=\"cu-select\"> inside <div class=\"cu-select-wrapper\"> for custom arrow decoration.",
  "example": "<div class=\"cu-select-wrapper\"><select class=\"cu-select\"><option>Option</option></select></div>"
}
---
**Select** — custom arrow decoration
- `cu-select-sm` — small size (h-8, matches cu-button-sm)
```html
<div class="cu-select-wrapper">
  <select class="cu-select">
    <option>Option 1</option>
  </select>
</div>
```
