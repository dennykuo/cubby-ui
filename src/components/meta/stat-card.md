---
{
  "name": "Stat Card",
  "category": "dataDisplay",
  "interactive": false,
  "cssClasses": {
    "base": "cu-stat",
    "parts": [
      "cu-stat-header",
      "cu-stat-label",
      "cu-stat-value",
      "cu-stat-description"
    ],
    "trend": [
      "cu-stat-trend",
      "cu-stat-trend-up",
      "cu-stat-trend-down"
    ],
    "variants": [
      "cu-stat-flat",
      "cu-stat-ghost",
      "cu-stat-sharp"
    ]
  },
  "example": "<div class=\"cu-stat\"><div class=\"cu-stat-header\"><span class=\"cu-stat-label\">Revenue</span></div><div class=\"cu-stat-value\">$12,345</div><span class=\"cu-stat-trend cu-stat-trend-up\">↑ 20%</span></div>"
}
---
**Stat Card** — `cu-stat`, `cu-stat-header`, `cu-stat-label`, `cu-stat-icon`, `cu-stat-icon-box`, `cu-stat-value`, `cu-stat-description`, `cu-stat-trend`, `cu-stat-trend-up/down`, `cu-stat-trend-pill`, `cu-stat-footer`, `cu-stat-accent`. Variants: `cu-stat-flat` (no shadow), `cu-stat-ghost` (no border/shadow), `cu-stat-sharp` (no border-radius), `cu-stat-hover` (hover elevation). Icon box colors: `cu-stat-icon-box-secondary/success/warning/destructive/info`. Accent colors: `cu-stat-accent-success/warning/destructive/info`.
```html
<div class="cu-stat">
  <div class="cu-stat-header">
    <span class="cu-stat-label">Revenue</span>
  </div>
  <div class="cu-stat-value">$12,345</div>
  <p class="cu-stat-description">
    <span class="cu-stat-trend cu-stat-trend-up">+20%</span> vs last month
  </p>
</div>
```
