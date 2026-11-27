---
{
  "name": "Popover",
  "category": "overlay",
  "interactive": true,
  "cssClasses": {
    "base": "cu-popover",
    "parts": [
      "cu-popover-content"
    ],
    "sizes": [
      "cu-popover-content-sm",
      "cu-popover-content-lg"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-popover",
    "trigger": "data-cu-popover-trigger",
    "content": "data-cu-popover-content"
  },
  "aria": [
    "dialog"
  ],
  "notes": "Add hidden attribute to content initially. cu-popover-content-sm = w-56, cu-popover-content-lg = w-96. The panel opens in the top layer (Popover API, position: fixed at the trigger), so overflow containers (tables, scrollable dialogs) never clip it; it flips above when there is no room below and shifts to stay inside the viewport. data-cu-placement=\"top|bottom|top-end|bottom-end|top-start|bottom-start\" on the panel sets the preferred side/alignment; the side actually used is written to data-cu-side. Fires cu:popover:open / cu:popover:close; Escape returns focus to the trigger when it was inside the panel.",
  "example": "<div class=\"cu-popover\" data-cu-popover><button class=\"cu-button cu-button-outline\" data-cu-popover-trigger>Info</button><div class=\"cu-popover-content\" data-cu-popover-content hidden>Content</div></div>"
}
---
**Popover** ⚡ Interactive — click to toggle panel
Sizes: `cu-popover-content-sm` (w-56), `cu-popover-content-lg` (w-96)
```html
<div class="cu-popover" data-cu-popover>
  <button class="cu-button cu-button-outline" data-cu-popover-trigger>Info</button>
  <div class="cu-popover-content" data-cu-popover-content hidden>
    Popover content here.
  </div>
</div>
```
Placement: the panel opens in the top layer under the trigger and flips above when there is no room; `data-cu-placement="top"` (or `top-end` / `bottom-end` …) on `data-cu-popover-content` sets the preferred side.
