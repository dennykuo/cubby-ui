---
{
  "name": "Toast",
  "category": "feedback",
  "interactive": true,
  "cssClasses": {
    "base": "cu-toast",
    "variants": [
      "cu-toast-default",
      "cu-toast-destructive",
      "cu-toast-success",
      "cu-toast-warning",
      "cu-toast-info"
    ],
    "parts": [
      "cu-toast-body",
      "cu-toast-title",
      "cu-toast-description",
      "cu-toast-close",
      "cu-toast-action",
      "cu-toast-action-btn"
    ],
    "container": "cu-toast-container",
    "containerPositions": [
      "cu-toast-container-bottom-right",
      "cu-toast-container-bottom-left",
      "cu-toast-container-top-right",
      "cu-toast-container-top-left",
      "cu-toast-container-top-center",
      "cu-toast-container-bottom-center"
    ]
  },
  "dataAttributes": {
    "trigger": "data-cu-toast-trigger",
    "title": "data-cu-toast-title",
    "description": "data-cu-toast-description",
    "variant": "data-cu-toast-variant",
    "duration": "data-cu-toast-duration",
    "container": "data-cu-toast-container",
    "max": "data-cu-toast-max",
    "close": "data-cu-toast-close",
    "closeText": "data-cu-toast-close-text"
  },
  "notes": "Container auto-created at bottom-right if not in DOM. Default duration: 5000ms; duration 0 (data-cu-toast-duration='0' on the trigger, or duration: 0 in CubbyUI.toast.show) disables auto-dismiss. Default max stack: 5. data-cu-toast-variant values: default | destructive | success | warning | info. Programmatic API: CubbyUI.toast.show({ title, description, variant, duration, action }) — action: { label, onClick(event, toast) } renders a cu-toast-action-btn that dismisses the toast after onClick unless event.preventDefault() is called — and CubbyUI.toast.promise(asyncFn, { loading, success, error }) for async operations. Generated close buttons are named \"Close\"; localize with data-cu-toast-close-text on the container (e.g. \"關閉通知\").",
  "example": "<button class=\"cu-button cu-button-default\" data-cu-toast-trigger data-cu-toast-title=\"Saved\" data-cu-toast-variant=\"success\">Save</button>"
}
---
**Toast** ⚡ Interactive — triggered by button click, auto-dismissed
Variants: `cu-toast-default`, `cu-toast-destructive`, `cu-toast-success`, `cu-toast-warning`, `cu-toast-info`
Toast container is auto-created if missing. Customize with `data-cu-toast-container` attributes.
```html
<!-- Trigger button -->
<button class="cu-button cu-button-default"
  data-cu-toast-trigger
  data-cu-toast-title="Saved!"
  data-cu-toast-description="Your changes have been saved."
  data-cu-toast-variant="success"
  data-cu-toast-duration="4000">
  Save
</button>

<!-- Optional: explicit container (auto-created at bottom-right if omitted) -->
<div class="cu-toast-container cu-toast-container-bottom-right"
  data-cu-toast-container
  data-cu-toast-max="5">
</div>
```
Container position variants: `cu-toast-container-top-right`, `cu-toast-container-top-left`, `cu-toast-container-bottom-right`, `cu-toast-container-bottom-left`, `cu-toast-container-top-center`, `cu-toast-container-bottom-center`
Action classes: `cu-toast-action` (action button container), `cu-toast-action-btn` (action button styling)
Duration: `data-cu-toast-duration` on the trigger (ms, default 5000; `"0"` keeps the toast until dismissed).
A11y: toasts use `role="status"` (`role="alert"` for destructive). Generated close buttons are named "Close"; localize with `data-cu-toast-close-text="關閉通知"` on the container.
Programmatic API: `CubbyUI.toast.show({ title, description, variant, duration, action })` — show a toast via JS (returns the toast element). `action: { label, onClick(event, toast) }` renders a `cu-toast-action-btn`; the toast closes after `onClick` unless it calls `event.preventDefault()`. `CubbyUI.toast.promise(promise, { loading, success, error })` — bind toast states to a Promise lifecycle.
