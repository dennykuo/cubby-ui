---
{
  "name": "Password Input",
  "category": "forms",
  "interactive": true,
  "cssClasses": {
    "base": "cu-password-input",
    "parts": [
      "cu-password-input-field",
      "cu-password-input-toggle"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-password-input",
    "toggle": "data-cu-password-toggle",
    "iconShow": "data-cu-password-icon-show",
    "iconHide": "data-cu-password-icon-hide"
  },
  "notes": "Password field with show/hide toggle button. Toggle switches input type between password and text. Icon elements (show/hide) are toggled via display:none. Place two icon elements inside the toggle button, one with data-cu-password-icon-show (visible when type=password) and one with data-cu-password-icon-hide (visible when type=text, initially hidden).",
  "example": "<div class=\"cu-password-input\" data-cu-password-input><input type=\"password\" class=\"cu-password-input-field\" placeholder=\"Password\"><button type=\"button\" class=\"cu-password-input-toggle\" data-cu-password-toggle><svg data-cu-password-icon-show><!-- eye icon --></svg><svg data-cu-password-icon-hide style=\"display:none\"><!-- eye-off icon --></svg></button></div>"
}
---
**Password Input** ⚡ Interactive — input with toggle visibility button
Classes: `cu-password-input` (container), `cu-password-input-field` (the text input, `pr-9` for toggle space), `cu-password-input-toggle` (eye icon button)
Data attributes: `data-cu-password-input`, `data-cu-password-toggle`, `data-cu-password-icon-show`, `data-cu-password-icon-hide`
```html
<div class="cu-password-input" data-cu-password-input>
  <input class="cu-password-input-field" type="password" placeholder="Enter password">
  <button type="button" class="cu-password-input-toggle" data-cu-password-toggle aria-label="Toggle password visibility">
    <svg data-cu-password-icon-show><!-- eye icon --></svg>
    <svg data-cu-password-icon-hide style="display:none"><!-- eye-off icon --></svg>
  </button>
</div>
```
