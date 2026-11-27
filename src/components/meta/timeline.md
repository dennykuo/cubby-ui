---
{
  "name": "Timeline",
  "category": "dataDisplay",
  "interactive": false,
  "cssClasses": {
    "base": "cu-timeline",
    "parts": [
      "cu-timeline-item",
      "cu-timeline-dot",
      "cu-timeline-dot-icon",
      "cu-timeline-content",
      "cu-timeline-title",
      "cu-timeline-description",
      "cu-timeline-time"
    ],
    "dotColors": [
      "cu-timeline-dot-primary",
      "cu-timeline-dot-success",
      "cu-timeline-dot-warning",
      "cu-timeline-dot-destructive",
      "cu-timeline-dot-info"
    ],
    "modifiers": [
      "cu-timeline-horizontal",
      "cu-timeline-alternating"
    ]
  },
  "astroComponents": [
    "Timeline",
    "TimelineItem",
    "TimelineDot",
    "TimelineContent",
    "TimelineTime"
  ],
  "notes": "cu-timeline-horizontal for horizontal step layout. cu-timeline-alternating for centered alternating left-right layout. Astro components available for typed props (variant, size, etc.).",
  "example": "<div class=\"cu-timeline\"><div class=\"cu-timeline-item\"><div class=\"cu-timeline-dot\"></div><div class=\"cu-timeline-content\"><div class=\"cu-timeline-title\">Event</div><div class=\"cu-timeline-time\">2h ago</div></div></div></div>"
}
---
**Timeline** — `cu-timeline`, `cu-timeline-item`, `cu-timeline-dot`, `cu-timeline-dot-icon`, `cu-timeline-content`, `cu-timeline-title`, `cu-timeline-description`, `cu-timeline-time`. Dot colors: `cu-timeline-dot-primary/success/warning/destructive/info/muted`. Modifiers: `cu-timeline-horizontal` (horizontal step layout), `cu-timeline-alternating` (centered alternating left-right layout).
```html
<div class="cu-timeline">
  <div class="cu-timeline-item">
    <div class="cu-timeline-dot cu-timeline-dot-success"></div>
    <div class="cu-timeline-content">
      <div class="cu-timeline-title">Event Title</div>
      <div class="cu-timeline-description">Details</div>
      <div class="cu-timeline-time">2 hours ago</div>
    </div>
  </div>
</div>
```
