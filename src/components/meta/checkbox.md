---
{
  "name": "Checkbox",
  "category": "forms",
  "interactive": false,
  "cssClasses": {
    "base": "cu-checkbox",
    "wrapper": "cu-checkbox-wrapper"
  },
  "notes": "REQUIRED: wrap input + label inside <div class=\"cu-checkbox-wrapper\">. Uses custom SVG checkmark drawn as a mask in --color-primary-foreground (follows the theme). input.indeterminate = true shows a dash.",
  "example": "<div class=\"cu-checkbox-wrapper\"><input type=\"checkbox\" id=\"cb\" class=\"cu-checkbox\"><label for=\"cb\">Check</label></div>"
}
---
**Checkbox** — custom SVG checkmark
The checkmark is drawn with a mask in `--color-primary-foreground`, so it follows the theme (a light brand `--color-primary` paired with a dark foreground gets a dark check). Setting `input.indeterminate = true` shows a dash.
```html
<div class="cu-checkbox-wrapper">
  <input type="checkbox" id="cb1" class="cu-checkbox">
  <label for="cb1">Check me</label>
</div>
```
