---
{
  "name": "Tour",
  "category": "overlay",
  "interactive": true,
  "cssClasses": {
    "base": "cu-tour-overlay",
    "parts": [
      "cu-tour-spotlight",
      "cu-tour-tooltip",
      "cu-tour-tooltip-title",
      "cu-tour-tooltip-description",
      "cu-tour-tooltip-footer",
      "cu-tour-tooltip-progress",
      "cu-tour-tooltip-actions",
      "cu-tour-tooltip-arrow",
      "cu-tour-dots",
      "cu-tour-dot"
    ],
    "modifiers": [
      "cu-tour-dot-active",
      "cu-tour-target",
      "cu-tour-tooltip-arrow-top",
      "cu-tour-tooltip-arrow-bottom",
      "cu-tour-tooltip-arrow-left",
      "cu-tour-tooltip-arrow-right"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-tour",
    "steps": "data-cu-tour-steps",
    "auto": "data-cu-tour-auto"
  },
  "notes": "Guided tour overlay. Steps defined as JSON array in data-cu-tour-steps. Each step: { target, title, description, placement }. Auto-start via data-cu-tour-auto or programmatic via cu:tour:start event. Fires cu:tour:complete when done.",
  "example": "<button type=\"button\" id=\"tour-start\" class=\"cu-button cu-button-outline\">Start tour</button><div data-cu-tour data-cu-tour-steps='[{\"target\":\"#tour-start\",\"title\":\"Click here\",\"description\":\"This button starts the tour.\"}]'></div><script>document.getElementById(\"tour-start\").addEventListener(\"click\", function () { document.querySelector(\"[data-cu-tour]\").dispatchEvent(new Event(\"cu:tour:start\")); });</script>"
}
---
**Tour** ⚡ Interactive — guided tour overlay with spotlight highlighting
Classes: `cu-tour-overlay`, `cu-tour-spotlight`, `cu-tour-tooltip`, `cu-tour-tooltip-title`, `cu-tour-tooltip-description`, `cu-tour-tooltip-footer`, `cu-tour-tooltip-progress`, `cu-tour-tooltip-actions`, `cu-tour-dots`, `cu-tour-dot`, `cu-tour-dot-active`, `cu-tour-target`
Data: `data-cu-tour`, `data-cu-tour-steps` (JSON array; each step `{ "target": CSS selector, "title", "description", "placement": top|bottom|left|right }` — the text key is `description`), `data-cu-tour-auto` (start on load)
There is no declarative trigger attribute: start the tour with `data-cu-tour-auto` or by dispatching `cu:tour:start` on the `[data-cu-tour]` element. Fires `cu:tour:complete` when finished.
```html
<h2 id="step1">Dashboard</h2>
<nav id="step2" class="cu-nav"><a class="cu-nav-item" href="#">Reports</a></nav>
<button type="button" id="start-tour" class="cu-button cu-button-outline">Start tour</button>

<div id="tour" data-cu-tour data-cu-tour-steps='[
  {"target": "#step1", "title": "Welcome", "description": "This is the first step.", "placement": "bottom"},
  {"target": "#step2", "title": "Features", "description": "Explore our features.", "placement": "right"}
]'>
</div>
<script>
  document.getElementById("start-tour").addEventListener("click", function () {
    document.getElementById("tour").dispatchEvent(new Event("cu:tour:start"));
  });
</script>
```
