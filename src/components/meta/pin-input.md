---
{
  "name": "Pin Input",
  "category": "forms",
  "interactive": true,
  "cssClasses": {
    "base": "cu-pin-input",
    "parts": [
      "cu-pin-input-field"
    ],
    "sizes": [
      "cu-pin-input-sm",
      "cu-pin-input-lg"
    ],
    "validation": [
      "cu-pin-input-error"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-pin-input",
    "type": "data-cu-pin-input-type"
  },
  "notes": "OTP / verification code input. Each field accepts one character, auto-advances on input. Backspace moves to previous field. Supports paste across all fields. Set data-cu-pin-input-type=\"numeric\" to restrict to digits only.",
  "example": "<div class=\"cu-pin-input\" data-cu-pin-input data-cu-pin-input-type=\"numeric\"><input class=\"cu-pin-input-field\" maxlength=\"1\" inputmode=\"numeric\"><input class=\"cu-pin-input-field\" maxlength=\"1\" inputmode=\"numeric\"><input class=\"cu-pin-input-field\" maxlength=\"1\" inputmode=\"numeric\"><input class=\"cu-pin-input-field\" maxlength=\"1\" inputmode=\"numeric\"></div>"
}
---
**Pin Input** ⚡ Interactive — multi-digit verification code input
Classes: `cu-pin-input` (container), `cu-pin-input-field` (individual digit box)
Sizes: `cu-pin-input-sm`, `cu-pin-input-lg`
Error: `cu-pin-input-error` (destructive border)
Data attributes: `data-cu-pin-input`, `data-cu-pin-input-type="numeric|alphanumeric"`
```html
<div class="cu-pin-input" data-cu-pin-input data-cu-pin-input-type="numeric">
  <input class="cu-pin-input-field" type="text" maxlength="1" inputmode="numeric">
  <input class="cu-pin-input-field" type="text" maxlength="1" inputmode="numeric">
  <input class="cu-pin-input-field" type="text" maxlength="1" inputmode="numeric">
  <input class="cu-pin-input-field" type="text" maxlength="1" inputmode="numeric">
</div>
```
