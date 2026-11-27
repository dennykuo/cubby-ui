---
{
  "name": "Dropzone",
  "category": "forms",
  "interactive": true,
  "cssClasses": {
    "base": "cu-dropzone",
    "parts": [
      "cu-dropzone-input",
      "cu-dropzone-icon",
      "cu-dropzone-title",
      "cu-dropzone-description"
    ],
    "states": [
      "cu-dropzone-active",
      "cu-dropzone-disabled"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-dropzone",
    "input": "data-cu-dropzone-input"
  },
  "notes": "cu-dropzone-active class auto-toggled on drag. Click on zone triggers file input; dropped files are assigned to the input and a change event is dispatched. Give the file input class cu-dropzone-input (visually hidden but focusable, so keyboard users can Tab to it and press Space / Enter) — do not use the hidden attribute.",
  "example": "<div class=\"cu-dropzone\" data-cu-dropzone><input type=\"file\" class=\"cu-dropzone-input\" data-cu-dropzone-input aria-label=\"Upload files\"><p class=\"cu-dropzone-title\">Drop files here</p></div>"
}
---
**Dropzone** ⚡ Interactive — drag-and-drop file upload
Classes: `cu-dropzone`, `cu-dropzone-input` (visually hidden but focusable file input — do not use the `hidden` attribute, keyboard users open the picker by focusing it and pressing Space / Enter), `cu-dropzone-icon`, `cu-dropzone-title`, `cu-dropzone-description`, `cu-dropzone-disabled`
```html
<div class="cu-dropzone" data-cu-dropzone>
  <input type="file" class="cu-dropzone-input" data-cu-dropzone-input multiple aria-label="Upload files">
  <p class="cu-dropzone-title">Drop files here or click to upload</p>
</div>
```
Active drag state: `cu-dropzone-active` class is toggled automatically. Dropped files are assigned to the input and a `change` event is dispatched on it.
