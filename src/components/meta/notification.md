---
{
  "name": "Notification",
  "category": "feedback",
  "interactive": false,
  "cssClasses": {
    "base": "cu-notification",
    "parts": [
      "cu-notification-icon",
      "cu-notification-content",
      "cu-notification-title",
      "cu-notification-description",
      "cu-notification-time",
      "cu-notification-actions",
      "cu-notification-close"
    ],
    "variants": [
      "cu-notification-info",
      "cu-notification-success",
      "cu-notification-warning",
      "cu-notification-destructive"
    ],
    "modifiers": [
      "cu-notification-unread",
      "cu-notification-list"
    ]
  },
  "notes": "Static notification cards for activity feeds and notification panels. For floating alerts, use Toast instead. Unread state via cu-notification-unread.",
  "example": "<div class=\"cu-notification\"><div class=\"cu-notification-icon\">🔔</div><div class=\"cu-notification-content\"><div class=\"cu-notification-title\">Title</div><div class=\"cu-notification-description\">Description</div></div></div>"
}
---
**Notification** — static notification cards for activity feeds and panels
Classes: `cu-notification`, `cu-notification-icon`, `cu-notification-content`, `cu-notification-title`, `cu-notification-description`, `cu-notification-time`, `cu-notification-actions`, `cu-notification-close`, `cu-notification-unread`, `cu-notification-list`
Variants: `cu-notification-info`, `cu-notification-success`, `cu-notification-warning`, `cu-notification-destructive`
```html
<div class="cu-notification cu-notification-unread">
  <div class="cu-notification-icon">🔔</div>
  <div class="cu-notification-content">
    <div class="cu-notification-title">New message</div>
    <div class="cu-notification-description">You have a new message from Alex.</div>
    <div class="cu-notification-time">2 min ago</div>
  </div>
  <button class="cu-notification-close">&times;</button>
</div>
```
