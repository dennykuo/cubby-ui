---
{
  "name": "Hover Card",
  "category": "overlay",
  "interactive": true,
  "cssClasses": {
    "base": "cu-hover-card",
    "parts": [
      "cu-hover-card-content"
    ]
  },
  "notes": "Works without JS: the card shows on :hover and on keyboard focus inside the root (:focus-within), positioned absolutely under the trigger. Add data-cu-hover-card to the root for the JS mode: the card opens in the top layer (Popover API, never clipped by overflow containers, flips above when there is no room below) after data-cu-hover-card-delay ms (default 200) on pointer enter or focus of the trigger, and closes 100 ms after the pointer leaves both trigger and card, on blur or on Escape. The trigger is [data-cu-hover-card-trigger], else the first child that is not the card; it should be focusable (link or button). cu-hover-card-content-top or data-cu-placement=\"top\" prefers the side above. Fires cu:hover-card:open / cu:hover-card:close.",
  "example": "<div class=\"cu-hover-card\" data-cu-hover-card>\n  <a href=\"/users/jane\" data-cu-hover-card-trigger>@jane</a>\n  <div class=\"cu-hover-card-content\">Jane Doe — Product designer</div>\n</div>",
  "dataAttributes": {
    "root": "data-cu-hover-card",
    "trigger": "data-cu-hover-card-trigger",
    "delay": "data-cu-hover-card-delay",
    "placement": "data-cu-placement"
  }
}
---
**Hover Card** — shown on hover / keyboard focus; optional JS mode (`data-cu-hover-card`) positions it in the top layer
```html
<!-- CSS only: :hover / :focus-within (the trigger should be focusable) -->
<div class="cu-hover-card">
  <a href="#">Hover or focus me</a>
  <div class="cu-hover-card-content">Card content</div>
</div>

<!-- JS mode: top layer + flip, open delay, Escape to close -->
<div class="cu-hover-card" data-cu-hover-card>
  <a href="/users/jane" data-cu-hover-card-trigger>@jane</a>
  <div class="cu-hover-card-content">Jane Doe — Product designer</div>
</div>
```
