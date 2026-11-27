---
{
  "name": "Diff Viewer",
  "category": "content",
  "interactive": false,
  "cssClasses": {
    "base": "cu-diff-viewer",
    "parts": [
      "cu-diff-viewer-header",
      "cu-diff-viewer-filename",
      "cu-diff-viewer-line",
      "cu-diff-viewer-line-number",
      "cu-diff-viewer-line-content",
      "cu-diff-viewer-hunk",
      "cu-diff-viewer-side",
      "cu-diff-viewer-side-header",
      "cu-diff-viewer-expand"
    ],
    "variants": [
      "cu-diff-viewer-line-added",
      "cu-diff-viewer-line-removed",
      "cu-diff-viewer-line-unchanged"
    ],
    "modifiers": [
      "cu-diff-viewer-side-by-side",
      "cu-diff-viewer-word-added",
      "cu-diff-viewer-word-removed"
    ]
  },
  "notes": "Code diff viewer with unified or side-by-side layout. Lines use ::before pseudo for +/- prefix. Word-level highlighting via inline spans.",
  "example": "<div class=\"cu-diff-viewer\"><div class=\"cu-diff-viewer-header\"><span class=\"cu-diff-viewer-filename\">file.js</span></div><div class=\"cu-diff-viewer-line cu-diff-viewer-line-added\"><span class=\"cu-diff-viewer-line-number\">1</span><span class=\"cu-diff-viewer-line-content\">added line</span></div></div>"
}
---
**Diff Viewer** — code diff display (unified or side-by-side)
Classes: `cu-diff-viewer`, `cu-diff-viewer-header`, `cu-diff-viewer-filename`, `cu-diff-viewer-hunk`, `cu-diff-viewer-line`, `cu-diff-viewer-line-number`, `cu-diff-viewer-line-content`, `cu-diff-viewer-line-added`, `cu-diff-viewer-line-removed`, `cu-diff-viewer-line-unchanged`, `cu-diff-viewer-side-by-side`, `cu-diff-viewer-side`, `cu-diff-viewer-word-added`, `cu-diff-viewer-word-removed`
```html
<div class="cu-diff-viewer">
  <div class="cu-diff-viewer-header">
    <span class="cu-diff-viewer-filename">src/app.js</span>
  </div>
  <div class="cu-diff-viewer-hunk">@@ -1,3 +1,4 @@</div>
  <div class="cu-diff-viewer-line cu-diff-viewer-line-unchanged">
    <span class="cu-diff-viewer-line-number">1</span>
    <span class="cu-diff-viewer-line-content">import React from 'react';</span>
  </div>
  <div class="cu-diff-viewer-line cu-diff-viewer-line-removed">
    <span class="cu-diff-viewer-line-number">2</span>
    <span class="cu-diff-viewer-line-content">const App = () => null;</span>
  </div>
  <div class="cu-diff-viewer-line cu-diff-viewer-line-added">
    <span class="cu-diff-viewer-line-number">2</span>
    <span class="cu-diff-viewer-line-content">const App = () => &lt;div&gt;Hello&lt;/div&gt;;</span>
  </div>
</div>
```
