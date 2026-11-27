---
{
  "name": "Alert",
  "category": "feedback",
  "interactive": false,
  "cssClasses": {
    "base": "cu-alert",
    "variants": [
      "cu-alert-default",
      "cu-alert-destructive",
      "cu-alert-success",
      "cu-alert-warning",
      "cu-alert-info"
    ],
    "parts": [
      "cu-alert-title",
      "cu-alert-description",
      "cu-alert-expandable-content",
      "cu-alert-expand-trigger"
    ],
    "modifiers": [
      "cu-alert-accent"
    ]
  },
  "dataAttributes": {
    "expandable": "data-cu-alert-expandable",
    "expandTrigger": "data-cu-alert-expand-trigger",
    "expandableContent": "data-cu-alert-expandable-content"
  },
  "notes": "cu-alert-accent adds a prominent filled emphasis (full border + tinted background) for stronger visual. Expandable alerts use data-cu-alert-expandable with data-cu-alert-expand-trigger and data-cu-alert-expandable-content. In forced colors (Windows High Contrast) variant colours collapse to system colours (the icon follows the text colour, cu-alert-accent gets a 2px border); give each variant a distinct icon and title.",
  "example": "<div class=\"cu-alert cu-alert-success\"><div class=\"cu-alert-title\">Success</div><div class=\"cu-alert-description\">Done!</div></div>"
}
---
**Alert**
Variants: `cu-alert-default`, `cu-alert-destructive`, `cu-alert-success`, `cu-alert-warning`, `cu-alert-info`
Modifier: `cu-alert-accent` (prominent filled emphasis: full border + tinted background)
Forced colors (Windows High Contrast): variant colours collapse to system colours (the icon follows the text colour, `cu-alert-accent` gets a 2px border) — give each variant a distinct icon and title.
Expandable: `cu-alert-expandable-content` (expandable content area), `cu-alert-expand-trigger` (expand toggle button)
Data attributes: `data-cu-alert-expandable` (on container), `data-cu-alert-expand-trigger` (on toggle button), `data-cu-alert-expandable-content` (on content area; the single child `<div>` is what collapses)
```html
<div class="cu-alert cu-alert-success">
  <div class="cu-alert-title">Success</div>
  <div class="cu-alert-description">Operation completed.</div>
</div>

<!-- Expandable -->
<div class="cu-alert cu-alert-info" data-cu-alert-expandable>
  <div>
    <h5 class="cu-alert-title">Update available</h5>
    <p class="cu-alert-description">A new version is available.</p>
    <button type="button" class="cu-alert-expand-trigger" data-cu-alert-expand-trigger aria-expanded="false">Show details</button>
  </div>
  <div class="cu-alert-expandable-content" data-cu-alert-expandable-content>
    <div>Release notes…</div>
  </div>
</div>
```
