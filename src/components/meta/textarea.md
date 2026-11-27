---
{
  "name": "Textarea",
  "category": "forms",
  "interactive": false,
  "cssClasses": {
    "base": "cu-textarea",
    "modifiers": [
      "cu-textarea-auto"
    ],
    "validation": [
      "cu-textarea-error",
      "cu-textarea-success"
    ]
  },
  "notes": "cu-textarea-auto uses field-sizing: content for auto-height (progressive enhancement).",
  "example": "<textarea class=\"cu-textarea\"></textarea>"
}
---
**Textarea**
Validation: `cu-textarea-error`, `cu-textarea-success`
Auto-resize: `cu-textarea-auto` (uses `field-sizing: content`)
```html
<textarea class="cu-textarea"></textarea>
<textarea class="cu-textarea cu-textarea-auto"></textarea>
```
