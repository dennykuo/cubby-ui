---
{
  "name": "Form Group",
  "category": "forms",
  "interactive": false,
  "cssClasses": {
    "base": "cu-form-group",
    "parts": [
      "cu-form-description",
      "cu-form-error"
    ]
  },
  "example": "<div class=\"cu-form-group\"><label for=\"project-name\" class=\"cu-label\">Name</label><input id=\"project-name\" class=\"cu-input\" aria-describedby=\"project-name-help\"><p id=\"project-name-help\" class=\"cu-form-description\">Helper</p></div>"
}
---
**Form Group** — wraps label + input + description/error
```html
<div class="cu-form-group">
  <label for="name" class="cu-label cu-label-required">Name</label>
  <input id="name" class="cu-input" required aria-describedby="name-help name-error">
  <p id="name-help" class="cu-form-description">Helper text</p>
  <p id="name-error" class="cu-form-error">Error message</p>
</div>
```
