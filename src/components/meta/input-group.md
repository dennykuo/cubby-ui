---
{
  "name": "Input Group",
  "category": "forms",
  "interactive": false,
  "cssClasses": {
    "base": "cu-input-group",
    "parts": [
      "cu-input-group-text"
    ],
    "states": [
      "cu-input-group-disabled"
    ]
  },
  "notes": "Groups input with addon text/icons. Children border-radius flattened; first-child gets rounded-l-lg, last-child gets rounded-r-lg. Negative margin (-ml-px) prevents double borders. Use cu-input inside the group for the input field.",
  "example": "<div class=\"cu-input-group\"><span class=\"cu-input-group-text\">https://</span><input class=\"cu-input\" placeholder=\"example.com\"></div>"
}
---
**Input Group** — combine input with text/icon addons
Classes: `cu-input-group` (flex container, merges border-radius), `cu-input-group-text` (text/icon addon with muted bg), `cu-input-group-disabled` (disabled state for entire group)
Children border-radius is auto-reset; first child gets `rounded-l-lg`, last gets `rounded-r-lg`. Adjacent children overlap borders with `-ml-px`.
```html
<div class="cu-input-group">
  <span class="cu-input-group-text">https://</span>
  <input type="text" class="cu-input" placeholder="example.com">
</div>
```
