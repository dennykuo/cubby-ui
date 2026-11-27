---
{
  "name": "Copy Button",
  "category": "basic",
  "interactive": true,
  "cssClasses": {
    "base": "cu-copy-button",
    "variants": [
      "cu-copy-button-outline"
    ],
    "sizes": [
      "cu-copy-button-sm",
      "cu-copy-button-lg"
    ],
    "parts": [
      "cu-copy-button-icon",
      "cu-copy-button-check"
    ],
    "field": [
      "cu-copy-field",
      "cu-copy-field-value",
      "cu-copy-field-muted",
      "cu-copy-field-multiline"
    ],
    "states": [
      "data-cu-copied",
      "data-cu-copy-failed"
    ]
  },
  "dataAttributes": {
    "copy": "data-cu-copy",
    "target": "data-cu-copy-target",
    "label": "data-cu-copy-label",
    "successText": "data-cu-copy-success-text",
    "errorText": "data-cu-copy-error-text",
    "duration": "data-cu-copy-duration",
    "live": "data-cu-copy-live"
  },
  "aria": [
    "status"
  ],
  "notes": "One-click copy. Put the text in data-cu-copy=\"...\", or point data-cu-copy-target=\"#selector\" at an element (input / textarea / select copy their value; other elements copy trimmed textContent). Handled by a single document-level delegated click listener, so dynamically added buttons work without re-init (removed by CubbyUI.destroy()). On success the button gets data-cu-copied (cu-copy-button-icon hides, cu-copy-button-check shows) and fires cu:copy-button:copy { text }; on failure (Clipboard API unavailable / denied and execCommand fallback fails) it gets data-cu-copy-failed and fires cu:copy-button:error. An optional [data-cu-copy-label] child swaps its text to data-cu-copy-success-text (default \"Copied!\") / data-cu-copy-error-text (default \"Copy failed\"). State resets after data-cu-copy-duration ms (default 2000). cu-copy-field wraps a read-only value (cu-copy-field-value: span, code or input readonly) with a copy button for IDs / API keys / commands; cu-copy-field-multiline keeps line breaks for snippets. A11y: Icon-only buttons need aria-label. Success / error messages are announced through a shared visually hidden role=\"status\" aria-live=\"polite\" region (data-cu-copy-live), auto-created when absent. SVG icons use aria-hidden=\"true\".",
  "example": "<button type=\"button\" class=\"cu-copy-button\" data-cu-copy=\"usr_8f2a91\" aria-label=\"Copy user ID\"><svg class=\"cu-copy-button-icon\" aria-hidden=\"true\"><!-- copy icon --></svg><svg class=\"cu-copy-button-check\" aria-hidden=\"true\"><!-- check icon --></svg></button>\n<div class=\"cu-copy-field\"><code id=\"api-key\" class=\"cu-copy-field-value\">sk_live_51H8xQ2</code><button type=\"button\" class=\"cu-copy-button cu-copy-button-sm\" data-cu-copy-target=\"#api-key\" aria-label=\"Copy API key\"><svg class=\"cu-copy-button-icon\" aria-hidden=\"true\"><!-- copy icon --></svg><svg class=\"cu-copy-button-check\" aria-hidden=\"true\"><!-- check icon --></svg></button></div>"
}
---
**Copy Button** ⚡ JS-driven (document-level delegated click; dynamically added buttons work without re-init)
Classes: `cu-copy-button` (ghost, h-8, square when icon-only), `cu-copy-button-outline`, `cu-copy-button-sm` (h-7), `cu-copy-button-lg` (h-9), `cu-copy-button-icon` (copy icon, hidden while copied), `cu-copy-button-check` (check icon, shown while copied)
Copy Field: `cu-copy-field` (read-only value + button), `cu-copy-field-value` (code / span / input readonly, truncated mono text), `cu-copy-field-muted` (tinted, no shadow), `cu-copy-field-multiline` (keeps line breaks, scrolls)
Data: `data-cu-copy="text"` or `data-cu-copy-target="#selector"` (input/textarea/select → value, other elements → trimmed textContent); optional `data-cu-copy-label` (child text swaps to the message), `data-cu-copy-success-text` (default "Copied!"), `data-cu-copy-error-text` (default "Copy failed"), `data-cu-copy-duration` (ms, default 2000), `data-cu-copy-live` (custom aria-live region; auto-created otherwise)
States: `data-cu-copied` (success), `data-cu-copy-failed` (Clipboard API unavailable / denied and execCommand fallback failed). Events: `cu:copy-button:copy` (detail.text), `cu:copy-button:error` (detail.error), both bubble.
A11y: icon-only buttons need `aria-label`; messages are announced via a shared visually hidden `role="status"` `aria-live="polite"` region.
```html
<button type="button" class="cu-copy-button" data-cu-copy="usr_8f2a91c4" aria-label="Copy user ID">
  <svg class="cu-copy-button-icon" aria-hidden="true"><!-- copy icon --></svg>
  <svg class="cu-copy-button-check" aria-hidden="true"><!-- check icon --></svg>
</button>

<div class="cu-copy-field">
  <code id="api-key" class="cu-copy-field-value">sk_live_51H8xQ2</code>
  <button type="button" class="cu-copy-button cu-copy-button-sm" data-cu-copy-target="#api-key" aria-label="Copy API key">
    <svg class="cu-copy-button-icon" aria-hidden="true"><!-- copy icon --></svg>
    <svg class="cu-copy-button-check" aria-hidden="true"><!-- check icon --></svg>
  </button>
</div>

<button type="button" class="cu-copy-button cu-copy-button-outline" data-cu-copy="https://example.com/invite">
  <svg class="cu-copy-button-icon" aria-hidden="true"><!-- copy icon --></svg>
  <svg class="cu-copy-button-check" aria-hidden="true"><!-- check icon --></svg>
  <span data-cu-copy-label>Copy link</span>
</button>
```
