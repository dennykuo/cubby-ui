---
{
  "name": "Code Block",
  "category": "dataDisplay",
  "interactive": true,
  "cssClasses": {
    "base": "cu-code-block",
    "variants": [
      "cu-code-block-light"
    ],
    "parts": [
      "cu-code-block-header",
      "cu-code-block-pre",
      "cu-code-block-copy"
    ],
    "states": [
      "data-cu-copied",
      "data-cu-copy-failed"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-code-block",
    "copy": "data-cu-code-block-copy",
    "label": "data-cu-code-block-label",
    "successText": "data-cu-code-block-success-text",
    "errorText": "data-cu-code-block-error-text"
  },
  "aria": [
    "status"
  ],
  "notes": "Code container with optional header (language label) and copy button. Default dark theme; add cu-code-block-light for light variant. Copy button can be absolute (no header) or inline (inside header). Clicking [data-cu-code-block-copy] copies the textContent of .cu-code-block-pre (line breaks and whitespace preserved) using the Clipboard API, falling back to execCommand(\"copy\"). On success the button gets data-cu-copied and fires cu:code-block:copy { text }; on failure it gets data-cu-copy-failed and fires cu:code-block:error { error } (both bubble). The [data-cu-code-block-label] text swaps to data-cu-code-block-success-text (default \"Copied!\") / data-cu-code-block-error-text (default \"Copy failed\"), set on the root, and is restored after 2000 ms. A11y: messages are announced through the visually hidden role=\"status\" aria-live=\"polite\" region shared with Copy Button (data-cu-copy-live), auto-created when absent. Set language-xxx class on <code> element for third-party syntax highlighting (Prism.js / Highlight.js).",
  "example": "<div class=\"cu-code-block\" data-cu-code-block><div class=\"cu-code-block-header\"><span>HTML</span><button class=\"cu-code-block-copy\" data-cu-code-block-copy><span data-cu-code-block-label>Copy</span></button></div><pre class=\"cu-code-block-pre\"><code class=\"language-html\">&lt;div&gt;Hello&lt;/div&gt;</code></pre></div>"
}
---
**Code Block** — code display with optional header, copy button, and syntax highlighting support
Classes: `cu-code-block` (container, dark bg), `cu-code-block-light` (light bg variant with subtle border), `cu-code-block-header` (top bar with filename/language + copy btn), `cu-code-block-pre` (scrollable code area), `cu-code-block-copy` (copy button, absolute top-right when no header, inline when inside header)
Copy (JS): `data-cu-code-block` on the container + `data-cu-code-block-copy` on the button copies the `cu-code-block-pre` textContent (line breaks preserved) via the Clipboard API, falling back to `execCommand("copy")`. Optional on the container: `data-cu-code-block-success-text` (default "Copied!"), `data-cu-code-block-error-text` (default "Copy failed"); a `data-cu-code-block-label` child shows the message and is restored after 2000 ms.
States (on the button): `data-cu-copied` (success), `data-cu-copy-failed` (Clipboard API unavailable / denied and fallback failed). Events: `cu:code-block:copy` (detail.text), `cu:code-block:error` (detail.error), both bubble. A11y: messages are announced via the visually hidden `role="status"` region shared with Copy Button (`data-cu-copy-live`).
Syntax highlighting: add `language-xxx` class on `<code>` element to enable third-party highlighting (Prism.js / Highlight.js).
```html
<div class="cu-code-block">
  <div class="cu-code-block-header">
    <span>index.js</span>
    <button class="cu-code-block-copy">Copy</button>
  </div>
  <pre class="cu-code-block-pre"><code class="language-javascript">const x = 42;</code></pre>
</div>

<!-- Light variant -->
<div class="cu-code-block cu-code-block-light">
  <button class="cu-code-block-copy">Copy</button>
  <pre class="cu-code-block-pre"><code>npm install cubby-ui</code></pre>
</div>
```
