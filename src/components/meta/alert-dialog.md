---
{
  "name": "Alert Dialog",
  "category": "overlay",
  "interactive": true,
  "cssClasses": {
    "base": "cu-alert-dialog",
    "parts": [
      "cu-alert-dialog-header",
      "cu-alert-dialog-title",
      "cu-alert-dialog-description",
      "cu-alert-dialog-footer"
    ]
  },
  "dataAttributes": {
    "trigger": "data-cu-alert-dialog-trigger",
    "dialog": "data-cu-alert-dialog",
    "cancel": "data-cu-alert-dialog-cancel",
    "action": "data-cu-alert-dialog-action"
  },
  "aria": [
    "alertdialog"
  ],
  "notes": "Uses native <dialog>. Does NOT close on backdrop click (intentional for blocking confirmation). trigger value must match <dialog id>. The <dialog> must have data-cu-alert-dialog, otherwise cancel / action buttons do nothing and role=alertdialog is not set.",
  "example": "<button type=\"button\" data-cu-alert-dialog-trigger=\"confirm\">Delete</button><dialog id=\"confirm\" class=\"cu-alert-dialog\" data-cu-alert-dialog><div class=\"cu-alert-dialog-header\"><h2 class=\"cu-alert-dialog-title\">Confirm</h2><p class=\"cu-alert-dialog-description\">This cannot be undone.</p></div><div class=\"cu-alert-dialog-footer\"><button type=\"button\" data-cu-alert-dialog-cancel>Cancel</button><button type=\"button\" data-cu-alert-dialog-action>Confirm</button></div></dialog>"
}
---
**Alert Dialog** ⚡ Interactive — blocking confirmation, uses native `<dialog>`
Closes on cancel or action buttons (NOT on backdrop click). The `<dialog>` needs `data-cu-alert-dialog` (sets `role="alertdialog"` and wires the cancel / action buttons).
```html
<button data-cu-alert-dialog-trigger="confirm-dialog" class="cu-button cu-button-destructive">Delete</button>

<dialog id="confirm-dialog" class="cu-alert-dialog" data-cu-alert-dialog>
  <div class="cu-alert-dialog-header">
    <h2 class="cu-alert-dialog-title">Are you sure?</h2>
    <p class="cu-alert-dialog-description">This action cannot be undone.</p>
  </div>
  <div class="cu-alert-dialog-footer">
    <button class="cu-button cu-button-outline" data-cu-alert-dialog-cancel>Cancel</button>
    <button class="cu-button cu-button-destructive" data-cu-alert-dialog-action>Delete</button>
  </div>
</dialog>
```
