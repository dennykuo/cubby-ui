---
{
  "name": "Avatar",
  "category": "basic",
  "interactive": false,
  "cssClasses": {
    "base": "cu-avatar",
    "parts": [
      "cu-avatar-image",
      "cu-avatar-fallback"
    ],
    "sizes": [
      "cu-avatar-sm",
      "cu-avatar-md",
      "cu-avatar-lg"
    ],
    "modifiers": [
      "cu-avatar-ring",
      "cu-avatar-square"
    ],
    "status": [
      "cu-avatar-status",
      "cu-avatar-status-online",
      "cu-avatar-status-offline",
      "cu-avatar-status-busy",
      "cu-avatar-status-away"
    ]
  },
  "notes": "Always add a size class (cu-avatar-sm / cu-avatar-md / cu-avatar-lg); cu-avatar alone has no size. Fallback shows when image fails to load. Status indicator: add cu-avatar-status + one status variant. In forced colors (Windows High Contrast) the status dot switches from hue to shape (online filled, offline hollow, busy filled with a bar, away half-filled); still state the status in text for screen readers.",
  "example": "<span class=\"cu-avatar cu-avatar-md\"><img class=\"cu-avatar-image\" src=\"photo.jpg\" alt=\"User\"><span class=\"cu-avatar-fallback\">AB</span></span>"
}
---
**Avatar**
Sizes (required): `cu-avatar-sm`, `cu-avatar-md`, `cu-avatar-lg`
Status: `cu-avatar-status` + `cu-avatar-status-online` / `cu-avatar-status-offline` / `cu-avatar-status-busy` / `cu-avatar-status-away`
Forced colors (Windows High Contrast): the status dot switches from hue to shape — online filled, offline hollow, busy filled with a bar, away half-filled. Still state the status in text (e.g. a visually hidden label) for screen readers.
Shape: `cu-avatar-square` (rounded-lg instead of rounded-full)
Ring: `cu-avatar-ring`
```html
<span class="cu-avatar cu-avatar-md">
  <img class="cu-avatar-image" src="photo.jpg" alt="User">
  <span class="cu-avatar-fallback">AB</span>
</span>
```
