---
{
  "name": "Floating Label",
  "category": "forms",
  "interactive": false,
  "cssClasses": {
    "base": "cu-floating-label",
    "parts": [
      "cu-floating-label-input",
      "cu-floating-label-text",
      "cu-floating-label-textarea"
    ],
    "modifiers": [
      "cu-floating-label-error",
      "cu-floating-label-success"
    ]
  },
  "notes": "Material Design-style floating label. Input MUST have placeholder=\" \" (space) for CSS :placeholder-shown to work. Label must come after input in DOM. Link them with id / for so clicking the label focuses the input.",
  "example": "<div class=\"cu-floating-label\"><input id=\"email\" type=\"email\" class=\"cu-floating-label-input\" placeholder=\" \"/><label for=\"email\" class=\"cu-floating-label-text\">Email</label></div>"
}
---
**Floating Label** — Material Design-style input with floating label
Classes: `cu-floating-label`, `cu-floating-label-input`, `cu-floating-label-text`, `cu-floating-label-textarea`, `cu-floating-label-error`, `cu-floating-label-success`
```html
<div class="cu-floating-label">
  <input id="email" type="email" class="cu-floating-label-input" placeholder=" " />
  <label for="email" class="cu-floating-label-text">Email</label>
</div>
```
Note: Input MUST have `placeholder=" "` (space) for the CSS `:placeholder-shown` selector to work. Link label and input with `for` / `id` so clicking the label focuses the field.
