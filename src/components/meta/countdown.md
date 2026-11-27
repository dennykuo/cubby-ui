---
{
  "name": "Countdown",
  "category": "content",
  "interactive": true,
  "cssClasses": {
    "base": "cu-countdown",
    "parts": [
      "cu-countdown-segment",
      "cu-countdown-value",
      "cu-countdown-label",
      "cu-countdown-separator"
    ],
    "sizes": [
      "cu-countdown-sm",
      "cu-countdown-lg"
    ],
    "modifiers": [
      "cu-countdown-flush",
      "cu-countdown-complete"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-countdown",
    "target": "data-cu-countdown-target",
    "days": "data-cu-countdown-days",
    "hours": "data-cu-countdown-hours",
    "minutes": "data-cu-countdown-minutes",
    "seconds": "data-cu-countdown-seconds"
  },
  "notes": "Countdown timer to a target ISO date. Auto-updates every second. Fires cu:countdown:complete when done. Use cu-countdown-flush for minimal look.",
  "example": "<div class=\"cu-countdown\" data-cu-countdown data-cu-countdown-target=\"2026-12-31T00:00:00\"><div class=\"cu-countdown-segment\"><span class=\"cu-countdown-value\" data-cu-countdown-days>00</span><span class=\"cu-countdown-label\">Days</span></div></div>"
}
---
**Countdown** — countdown timer to a target date
Classes: `cu-countdown`, `cu-countdown-segment`, `cu-countdown-value`, `cu-countdown-label`, `cu-countdown-separator`, `cu-countdown-sm`, `cu-countdown-lg`, `cu-countdown-flush`, `cu-countdown-complete`
Data: `data-cu-countdown`, `data-cu-countdown-target`, `data-cu-countdown-days`, `data-cu-countdown-hours`, `data-cu-countdown-minutes`, `data-cu-countdown-seconds`
```html
<div class="cu-countdown" data-cu-countdown data-cu-countdown-target="2026-12-31T00:00:00">
  <div class="cu-countdown-segment">
    <span class="cu-countdown-value" data-cu-countdown-days>00</span>
    <span class="cu-countdown-label">Days</span>
  </div>
  <span class="cu-countdown-separator">:</span>
  <div class="cu-countdown-segment">
    <span class="cu-countdown-value" data-cu-countdown-hours>00</span>
    <span class="cu-countdown-label">Hours</span>
  </div>
</div>
```
