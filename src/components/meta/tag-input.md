---
{
  "name": "Tag Input",
  "category": "forms",
  "interactive": true,
  "cssClasses": {
    "base": "cu-tag-input",
    "parts": [
      "cu-tag-input-field",
      "cu-tag-input-tag",
      "cu-tag-input-tag-remove"
    ],
    "variants": [
      "cu-tag-input-primary",
      "cu-tag-input-outline"
    ],
    "modifiers": [
      "cu-tag-input-disabled",
      "cu-tag-input-error",
      "cu-tag-input-success"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-tag-input",
    "field": "data-cu-tag-input-field",
    "maxTags": "data-cu-tag-max",
    "tagValue": "data-cu-tag-value"
  },
  "notes": "Tag/chip input with Enter to add and Backspace to remove. Prevents duplicate tags. Max tags limit via data-cu-tag-max. Fires cu:tag-input:change event.",
  "example": "<div class=\"cu-tag-input\" data-cu-tag-input><span class=\"cu-tag-input-tag\" data-cu-tag-value=\"Tag\">Tag<button type=\"button\" class=\"cu-tag-input-tag-remove\" aria-label=\"Remove Tag\">&times;</button></span><input class=\"cu-tag-input-field\" data-cu-tag-input-field placeholder=\"Add tag...\" aria-label=\"Add tag\"/></div>"
}
---
**Tag Input** — input for adding/removing tags with keyboard
Classes: `cu-tag-input`, `cu-tag-input-field`, `cu-tag-input-tag`, `cu-tag-input-tag-remove`, `cu-tag-input-primary`, `cu-tag-input-outline`, `cu-tag-input-error`, `cu-tag-input-success`, `cu-tag-input-disabled`
Data: `data-cu-tag-input`, `data-cu-tag-input-field`, `data-cu-tag-max="N"`, `data-cu-tag-value`
```html
<div class="cu-tag-input" data-cu-tag-input>
  <span class="cu-tag-input-tag" data-cu-tag-value="React">
    React
    <button class="cu-tag-input-tag-remove" type="button" aria-label="Remove React">&times;</button>
  </span>
  <input class="cu-tag-input-field" data-cu-tag-input-field placeholder="Add tag..." aria-label="Add tag" />
</div>
```
