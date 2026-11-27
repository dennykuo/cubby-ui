---
{
  "name": "Speed Dial",
  "category": "navigation",
  "interactive": true,
  "cssClasses": {
    "base": "cu-speed-dial",
    "parts": [
      "cu-speed-dial-trigger",
      "cu-speed-dial-actions",
      "cu-speed-dial-action",
      "cu-speed-dial-action-btn",
      "cu-speed-dial-action-label"
    ],
    "variants": [
      "cu-speed-dial-bottom-right",
      "cu-speed-dial-bottom-left",
      "cu-speed-dial-top-right",
      "cu-speed-dial-top-left"
    ],
    "modifiers": [
      "cu-speed-dial-sm",
      "cu-speed-dial-horizontal"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-speed-dial",
    "trigger": "data-cu-speed-dial-trigger",
    "actions": "data-cu-speed-dial-actions"
  },
  "notes": "Floating action button with expandable actions. Click trigger to toggle. Closes on outside click. Staggered animation on actions. Trigger rotates 45deg when open.",
  "example": "<div class=\"cu-speed-dial cu-speed-dial-bottom-right\" data-cu-speed-dial><div class=\"cu-speed-dial-actions\" data-cu-speed-dial-actions><div class=\"cu-speed-dial-action\"><button class=\"cu-speed-dial-action-btn\">✏️</button></div></div><button class=\"cu-speed-dial-trigger\" data-cu-speed-dial-trigger>+</button></div>"
}
---
**Speed Dial** — floating action button with expandable actions
Classes: `cu-speed-dial`, `cu-speed-dial-trigger`, `cu-speed-dial-actions`, `cu-speed-dial-action`, `cu-speed-dial-action-btn`, `cu-speed-dial-action-label`, `cu-speed-dial-sm`, `cu-speed-dial-horizontal`
Positions: `cu-speed-dial-bottom-right`, `cu-speed-dial-bottom-left`, `cu-speed-dial-top-right`, `cu-speed-dial-top-left`
Data: `data-cu-speed-dial`, `data-cu-speed-dial-trigger`, `data-cu-speed-dial-actions`
```html
<div class="cu-speed-dial cu-speed-dial-bottom-right" data-cu-speed-dial>
  <div class="cu-speed-dial-actions" data-cu-speed-dial-actions>
    <div class="cu-speed-dial-action">
      <span class="cu-speed-dial-action-label">Edit</span>
      <button class="cu-speed-dial-action-btn">✏️</button>
    </div>
  </div>
  <button class="cu-speed-dial-trigger" data-cu-speed-dial-trigger>+</button>
</div>
```
