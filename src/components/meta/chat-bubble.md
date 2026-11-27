---
{
  "name": "Chat Bubble",
  "category": "ai",
  "interactive": false,
  "cssClasses": {
    "base": "cu-chat-bubble",
    "variants": [
      "cu-chat-bubble-user",
      "cu-chat-bubble-assistant"
    ],
    "parts": [
      "cu-chat-bubble-avatar",
      "cu-chat-bubble-content",
      "cu-chat-bubble-name",
      "cu-chat-bubble-message",
      "cu-chat-bubble-timestamp",
      "cu-chat-bubble-actions",
      "cu-chat-bubble-action"
    ],
    "modifiers": [
      "cu-chat-bubble-message-prose"
    ]
  },
  "notes": "Use cu-chat-bubble-user for right-aligned user messages (primary bg) and cu-chat-bubble-assistant for left-aligned AI messages (muted bg). Actions are always visible.",
  "example": "<div class=\"cu-chat-bubble cu-chat-bubble-assistant\"><div class=\"cu-chat-bubble-avatar\"><img src=\"avatar.png\" alt=\"AI\" /></div><div class=\"cu-chat-bubble-content\"><span class=\"cu-chat-bubble-name\">Assistant</span><div class=\"cu-chat-bubble-message\">Hello!</div></div></div>"
}
---
**Chat Bubble** — `cu-chat-bubble`, variants: `cu-chat-bubble-user` (right-aligned, primary bg), `cu-chat-bubble-assistant` (left-aligned, muted bg). Parts: `cu-chat-bubble-avatar`, `cu-chat-bubble-content`, `cu-chat-bubble-name`, `cu-chat-bubble-message`, `cu-chat-bubble-timestamp`, `cu-chat-bubble-actions`, `cu-chat-bubble-action`. Modifier: `cu-chat-bubble-message-prose` for markdown content.
```html
<div class="cu-chat-bubble cu-chat-bubble-assistant">
  <div class="cu-chat-bubble-avatar">
    <img src="avatar.png" alt="AI" />
  </div>
  <div class="cu-chat-bubble-content">
    <span class="cu-chat-bubble-name">Assistant</span>
    <div class="cu-chat-bubble-message">Hello! How can I help you?</div>
    <div class="cu-chat-bubble-actions">
      <button class="cu-chat-bubble-action" aria-label="Copy"><!-- icon --></button>
    </div>
    <span class="cu-chat-bubble-timestamp">2:30 PM</span>
  </div>
</div>

<div class="cu-chat-bubble cu-chat-bubble-user">
  <div class="cu-chat-bubble-content">
    <div class="cu-chat-bubble-message">Can you help me with CSS?</div>
  </div>
</div>
```
