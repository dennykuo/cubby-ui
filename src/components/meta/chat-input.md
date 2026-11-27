---
{
  "name": "Chat Input",
  "category": "ai",
  "interactive": false,
  "cssClasses": {
    "base": "cu-chat-input",
    "parts": [
      "cu-chat-input-field",
      "cu-chat-input-actions",
      "cu-chat-input-send",
      "cu-chat-input-attach"
    ]
  },
  "notes": "Auto-growing textarea with field-sizing: content. Send button supports disabled state. Attach button is optional.",
  "example": "<div class=\"cu-chat-input\"><textarea class=\"cu-chat-input-field\" placeholder=\"Type a message...\" rows=\"1\"></textarea><div class=\"cu-chat-input-actions\"><button class=\"cu-chat-input-send\">Send</button></div></div>"
}
---
**Chat Input** — `cu-chat-input`, `cu-chat-input-field` (auto-growing textarea), `cu-chat-input-actions`, `cu-chat-input-send` (primary button), `cu-chat-input-attach` (ghost button).
```html
<div class="cu-chat-input">
  <textarea class="cu-chat-input-field" placeholder="Type a message..." rows="1"></textarea>
  <div class="cu-chat-input-actions">
    <button class="cu-chat-input-send" aria-label="Send"><!-- icon --></button>
  </div>
</div>
```
