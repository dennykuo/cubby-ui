---
{
  "name": "Dialog",
  "category": "overlay",
  "interactive": true,
  "cssClasses": {
    "base": "cu-dialog",
    "parts": [
      "cu-dialog-header",
      "cu-dialog-title",
      "cu-dialog-description",
      "cu-dialog-footer",
      "cu-dialog-close",
      "cu-dialog-body",
      "cu-dialog-scroll"
    ],
    "sizes": [
      "cu-dialog-sm",
      "cu-dialog-md",
      "cu-dialog-xl",
      "cu-dialog-full"
    ]
  },
  "dataAttributes": {
    "trigger": "data-cu-dialog-trigger",
    "dialog": "data-cu-dialog",
    "close": "data-cu-dialog-close"
  },
  "aria": [
    "dialog"
  ],
  "notes": "Uses native <dialog>. Closes on backdrop click. trigger value must match <dialog id>. Default size: cu-dialog-md. The <dialog> must have data-cu-dialog, otherwise data-cu-dialog-close buttons do nothing and aria-labelledby is not linked.",
  "example": "<button type=\"button\" data-cu-dialog-trigger=\"dlg\">Open</button><dialog id=\"dlg\" class=\"cu-dialog\" data-cu-dialog><div class=\"cu-dialog-header\"><h2 class=\"cu-dialog-title\">Title</h2><p class=\"cu-dialog-description\">Description</p></div><div class=\"cu-dialog-footer\"><button type=\"button\" data-cu-dialog-close>Close</button></div></dialog>"
}
---
**Dialog** ⚡ Interactive — uses native `<dialog>` element
Sizes: `cu-dialog-sm`, `cu-dialog-md` (default), `cu-dialog-xl`, `cu-dialog-full`
Scrollable layout: `cu-dialog-body` (flex column with max-height), `cu-dialog-scroll` (scrollable content area)
Trigger attribute value must match `<dialog id="...">`, and the `<dialog>` itself needs `data-cu-dialog` (otherwise `data-cu-dialog-close` buttons do nothing and the title / description are not linked via `aria-labelledby` / `aria-describedby`).
```html
<!-- Trigger -->
<button class="cu-button cu-button-default" data-cu-dialog-trigger="my-dialog">Open</button>

<!-- Dialog -->
<dialog id="my-dialog" class="cu-dialog" data-cu-dialog>
  <div class="cu-dialog-header">
    <h2 class="cu-dialog-title">Dialog Title</h2>
    <p class="cu-dialog-description">Description text.</p>
  </div>
  <div class="cu-dialog-footer">
    <button class="cu-button cu-button-outline" data-cu-dialog-close>Cancel</button>
    <button class="cu-button cu-button-default">Confirm</button>
  </div>
</dialog>
```
