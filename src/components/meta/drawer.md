---
{
  "name": "Drawer",
  "category": "overlay",
  "interactive": true,
  "cssClasses": {
    "base": "cu-drawer",
    "parts": [
      "cu-drawer-header",
      "cu-drawer-title",
      "cu-drawer-description",
      "cu-drawer-content",
      "cu-drawer-footer",
      "cu-drawer-close"
    ],
    "directions": [
      "cu-drawer-right",
      "cu-drawer-left",
      "cu-drawer-top",
      "cu-drawer-bottom"
    ]
  },
  "dataAttributes": {
    "trigger": "data-cu-drawer-trigger",
    "drawer": "data-cu-drawer",
    "close": "data-cu-drawer-close"
  },
  "aria": [
    "dialog"
  ],
  "notes": "Uses native <dialog>. Default direction: cu-drawer-right. trigger value must match <dialog id>. The <dialog> must have data-cu-drawer, otherwise data-cu-drawer-close buttons do nothing.",
  "example": "<button type=\"button\" data-cu-drawer-trigger=\"drawer\">Open</button><dialog id=\"drawer\" class=\"cu-drawer cu-drawer-right\" data-cu-drawer><div class=\"cu-drawer-header\"><h2 class=\"cu-drawer-title\">Title</h2><button type=\"button\" data-cu-drawer-close aria-label=\"Close\">✕</button></div><div class=\"cu-drawer-content\">Content</div></dialog>"
}
---
**Drawer** ⚡ Interactive — side panel, uses native `<dialog>`
Directions: `cu-drawer-right` (default), `cu-drawer-left`, `cu-drawer-top`, `cu-drawer-bottom`
The `<dialog>` needs `data-cu-drawer` (otherwise `data-cu-drawer-close` buttons do nothing).
```html
<button data-cu-drawer-trigger="my-drawer" class="cu-button cu-button-default">Open Drawer</button>

<dialog id="my-drawer" class="cu-drawer cu-drawer-right" data-cu-drawer>
  <div class="cu-drawer-header">
    <h2 class="cu-drawer-title">Drawer Title</h2>
    <button class="cu-button cu-button-ghost cu-button-icon" data-cu-drawer-close aria-label="Close">✕</button>
  </div>
  <div class="cu-drawer-content">Content</div>
  <div class="cu-drawer-footer">
    <button class="cu-button cu-button-outline" data-cu-drawer-close>Close</button>
  </div>
</dialog>
```
