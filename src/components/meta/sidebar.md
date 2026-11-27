---
{
  "name": "Sidebar",
  "category": "layout",
  "interactive": false,
  "cssClasses": {
    "base": "cu-sidebar",
    "parts": [
      "cu-sidebar-header",
      "cu-sidebar-content",
      "cu-sidebar-footer",
      "cu-sidebar-section",
      "cu-sidebar-section-title",
      "cu-sidebar-group",
      "cu-sidebar-group-title",
      "cu-sidebar-item",
      "cu-sidebar-separator"
    ],
    "states": [
      "cu-sidebar-item-active"
    ]
  },
  "notes": "Two-level hierarchy: cu-sidebar-section (top label, uppercase) > cu-sidebar-group (sub-group, bold) > cu-sidebar-item (link).",
  "example": "<aside class=\"cu-sidebar\"><div class=\"cu-sidebar-content\"><div class=\"cu-sidebar-section\"><div class=\"cu-sidebar-section-title\">SECTION</div><a href=\"#\" class=\"cu-sidebar-item cu-sidebar-item-active\">Link</a></div></div></aside>"
}
---
**Sidebar**
```html
<aside class="cu-sidebar">
  <div class="cu-sidebar-header">Brand / Logo</div>
  <div class="cu-sidebar-content">
    <div class="cu-sidebar-section">
      <div class="cu-sidebar-section-title">SECTION</div>
      <div class="cu-sidebar-group">
        <div class="cu-sidebar-group-title">Group</div>
        <a href="#" class="cu-sidebar-item cu-sidebar-item-active">Active Link</a>
        <a href="#" class="cu-sidebar-item">Link</a>
      </div>
    </div>
    <hr class="cu-sidebar-separator">
  </div>
  <div class="cu-sidebar-footer">Footer content</div>
</aside>
```
