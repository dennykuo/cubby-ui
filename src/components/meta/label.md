---
{
  "name": "Label",
  "category": "forms",
  "interactive": false,
  "cssClasses": {
    "base": "cu-label",
    "modifiers": [
      "cu-label-required"
    ]
  },
  "notes": "cu-label-required adds a red asterisk via CSS ::after.",
  "example": "<label for=\"name\" class=\"cu-label cu-label-required\">Name</label><input id=\"name\" class=\"cu-input\">"
}
---
**Label**
Required marker: `cu-label-required` (adds red asterisk after label)
Always associate the label with its control (`for` = the control's `id`, or wrap the control) so clicking the label focuses the field.
```html
<label for="field-name" class="cu-label">Field Name</label>
<input id="field-name" class="cu-input">
<label for="required-field" class="cu-label cu-label-required">Required Field</label>
<input id="required-field" class="cu-input" required>
```
