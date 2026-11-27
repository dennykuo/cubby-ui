---
{
  "name": "Steps",
  "category": "navigation",
  "interactive": false,
  "cssClasses": {
    "base": "cu-steps",
    "parts": [
      "cu-steps-item",
      "cu-steps-separator",
      "cu-steps-number",
      "cu-steps-content",
      "cu-steps-title",
      "cu-steps-description"
    ],
    "states": [
      "cu-steps-item-active",
      "cu-steps-item-completed",
      "cu-steps-item-upcoming",
      "cu-steps-item-error"
    ],
    "modifiers": [
      "cu-steps-vertical"
    ]
  },
  "notes": "A cu-steps-separator directly after a cu-steps-item-completed item is colored bg-primary automatically (sibling selector), so no inline style is needed to mark progress.",
  "example": "<div class=\"cu-steps\"><div class=\"cu-steps-item cu-steps-item-completed\">1</div><div class=\"cu-steps-separator\"></div><div class=\"cu-steps-item cu-steps-item-active\">2</div></div>"
}
---
**Steps** — progress indicator for multi-step workflows
Classes: `cu-steps`, `cu-steps-item`, `cu-steps-number`, `cu-steps-content`, `cu-steps-title`, `cu-steps-description`, `cu-steps-separator`
States: `cu-steps-item-completed`, `cu-steps-item-active`, `cu-steps-item-upcoming`, `cu-steps-item-error`
Modifiers: `cu-steps-vertical` (vertical layout)
A `cu-steps-separator` that directly follows a `cu-steps-item-completed` item turns `bg-primary` automatically.
```html
<div class="cu-steps">
  <div class="cu-steps-item cu-steps-item-completed">
    <div class="cu-steps-number">✓</div>
    <div class="cu-steps-content"><div class="cu-steps-title">Account</div></div>
  </div>
  <div class="cu-steps-separator"></div>
  <div class="cu-steps-item cu-steps-item-active">
    <div class="cu-steps-number">2</div>
    <div class="cu-steps-content"><div class="cu-steps-title">Profile</div></div>
  </div>
  <div class="cu-steps-separator"></div>
  <div class="cu-steps-item cu-steps-item-upcoming">
    <div class="cu-steps-number">3</div>
    <div class="cu-steps-content"><div class="cu-steps-title">Complete</div></div>
  </div>
</div>
```
Vertical layout:
```html
<div class="cu-steps cu-steps-vertical">
  <div class="cu-steps-item cu-steps-item-completed">
    <div class="cu-steps-number">✓</div>
    <div class="cu-steps-content">
      <div class="cu-steps-title">Order placed</div>
      <div class="cu-steps-description">Your order has been confirmed</div>
    </div>
  </div>
  <div class="cu-steps-separator"></div>
  <div class="cu-steps-item cu-steps-item-active">
    <div class="cu-steps-number">2</div>
    <div class="cu-steps-content"><div class="cu-steps-title">Shipping</div></div>
  </div>
</div>
```
Error state: use `cu-steps-item-error` on the item for destructive styling.
