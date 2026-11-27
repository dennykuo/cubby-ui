---
{
  "name": "Progress",
  "category": "feedback",
  "interactive": false,
  "cssClasses": {
    "base": "cu-progress",
    "bar": "cu-progress-bar",
    "modifiers": [
      "cu-progress-bar-striped",
      "cu-progress-bar-striped-animated",
      "cu-progress-bar-gradient",
      "cu-progress-multi"
    ],
    "circular": {
      "base": "cu-progress-circular",
      "parts": [
        "cu-progress-circular-track",
        "cu-progress-circular-bar",
        "cu-progress-circular-value"
      ],
      "modifiers": [
        "cu-progress-circular-indeterminate"
      ],
      "colors": [
        "cu-progress-circular-bar-success",
        "cu-progress-circular-bar-warning",
        "cu-progress-circular-bar-destructive",
        "cu-progress-circular-bar-info"
      ]
    }
  },
  "notes": "Set width via inline style or Tailwind on cu-progress-bar.",
  "example": "<div class=\"cu-progress\"><div class=\"cu-progress-bar\" style=\"width: 60%\"></div></div>"
}
---
**Progress**
Modifiers: `cu-progress-bar-striped`, `cu-progress-bar-striped-animated`, `cu-progress-bar-gradient`
Multi-segment: `cu-progress-multi` (container for multiple `cu-progress-bar` segments side by side)
Circular progress: `cu-progress-circular` (SVG container), `cu-progress-circular-track` (background track), `cu-progress-circular-bar` (progress bar stroke), `cu-progress-circular-value` (centered value label)
Circular color variants: `cu-progress-circular-bar-success`, `cu-progress-circular-bar-warning`, `cu-progress-circular-bar-destructive`, `cu-progress-circular-bar-info`
Circular animation: `cu-progress-circular-indeterminate` (spinning animation)
```html
<div class="cu-progress">
  <div class="cu-progress-bar" style="width: 60%"></div>
</div>
```
