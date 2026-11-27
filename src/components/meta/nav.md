---
{
  "name": "Nav",
  "category": "layout",
  "interactive": false,
  "cssClasses": {
    "base": "cu-nav",
    "parts": [
      "cu-nav-item"
    ],
    "states": [
      "cu-nav-item-active",
      "cu-nav-item-disabled"
    ],
    "modifiers": [
      "cu-nav-vertical"
    ]
  },
  "example": "<nav class=\"cu-nav\"><a href=\"/\" class=\"cu-nav-item cu-nav-item-active\">Home</a><a href=\"/about\" class=\"cu-nav-item\">About</a></nav>"
}
---
**Nav**
Active: `cu-nav-item-active`
Disabled: `cu-nav-item-disabled`
Vertical: add `cu-nav-vertical` to container
```html
<nav class="cu-nav">
  <a href="/" class="cu-nav-item cu-nav-item-active">Home</a>
  <a href="/about" class="cu-nav-item">About</a>
</nav>
```
