---
{
  "name": "Tabs",
  "category": "navigation",
  "interactive": true,
  "cssClasses": {
    "base": "cu-tabs",
    "parts": [
      "cu-tabs-list",
      "cu-tabs-trigger",
      "cu-tabs-content",
      "cu-tabs-trigger-badge",
      "cu-tabs-trigger-close",
      "cu-tabs-list-scrollable",
      "cu-tabs-scroll-btn",
      "cu-tabs-scroll-btn-end"
    ],
    "states": [
      "cu-tabs-trigger-active"
    ],
    "variants": [
      "cu-tabs-list-pills"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-tabs",
    "trigger": "data-cu-tabs-trigger",
    "content": "data-cu-tabs-content",
    "close": "data-cu-tabs-close",
    "scrollable": "data-cu-tabs-scrollable",
    "scrollStart": "data-cu-tabs-scroll-start",
    "scrollEnd": "data-cu-tabs-scroll-end"
  },
  "aria": [
    "tablist",
    "tab",
    "tabpanel"
  ],
  "notes": "trigger and content values must match. Default active tab: add cu-tabs-trigger-active to trigger and DO NOT add hidden to its content. Add hidden to all inactive content panels. Closable: put <span class=\"cu-tabs-trigger-close\" data-cu-tabs-close aria-hidden=\"true\">×</span> inside the trigger — a mouse-only target, never a nested button (JS forces aria-hidden and removes role / tabindex). Keyboard: Delete (or Backspace) on a focused closable tab closes it (aria-keyshortcuts=\"Delete\"); focus and, if it was active, selection move to the following tab (previous when last). Fires cu:tabs:close ({ value }). Arrow keys (APG, automatic activation): roving tabindex keeps only the selected tab in the Tab order; Left / Right (swapped in RTL) or Up / Down for a column-laid-out list move focus and select, wrapping; Home / End jump to the first / last; disabled tabs are skipped; aria-orientation follows the current layout.",
  "example": "<div class=\"cu-tabs\" data-cu-tabs><div class=\"cu-tabs-list\"><button class=\"cu-tabs-trigger cu-tabs-trigger-active\" data-cu-tabs-trigger=\"t1\">Tab 1</button><button class=\"cu-tabs-trigger\" data-cu-tabs-trigger=\"t2\">Tab 2</button></div><div class=\"cu-tabs-content\" data-cu-tabs-content=\"t1\">Panel 1</div><div class=\"cu-tabs-content\" data-cu-tabs-content=\"t2\" hidden>Panel 2</div></div>"
}
---
**Tabs** ⚡ Interactive — show/hide panels
Active trigger: `cu-tabs-trigger-active`
List variants: `cu-tabs-list-pills` (pill-shaped tab bar), `cu-tabs-list-underline` (underline-only, transparent background), `cu-tabs-list-vertical` (vertical column list — use with `cu-tabs-vertical` on the root container for side-by-side layout)
Tab extras: `cu-tabs-trigger-badge` (badge inside tab trigger), `cu-tabs-trigger-close` (close icon inside tab trigger — `<span class="cu-tabs-trigger-close" data-cu-tabs-close aria-hidden="true">×</span>`, a mouse target, never a nested button; Delete / Backspace on the focused tab closes it, `aria-keyshortcuts="Delete"` is set by JS; focus / selection move to the following tab, or the previous one; fires `cu:tabs:close`)
Scrollable: `cu-tabs-list-scrollable` (scrollable wrapper), `cu-tabs-scroll-btn` (scroll left button), `cu-tabs-scroll-btn-end` (scroll right button)
Data attributes: `data-cu-tabs-close` (on the close icon), `data-cu-tabs-scrollable` (on scrollable wrapper)
Keyboard (APG Tabs, automatic activation, set by JS): only the selected tab is in the Tab order (roving `tabindex`); Arrow keys move focus and select the next / previous tab (wrapping; Left / Right swapped in RTL), Home / End jump to the first / last; `disabled` / `aria-disabled="true"` tabs are skipped. A list laid out as a column (`cu-tabs-list-vertical`, including when it switches at a breakpoint) uses Up / Down, and `aria-orientation` follows the current layout.
```html
<div class="cu-tabs" data-cu-tabs>
  <div class="cu-tabs-list">
    <button class="cu-tabs-trigger cu-tabs-trigger-active" data-cu-tabs-trigger="tab1">Tab 1</button>
    <button class="cu-tabs-trigger" data-cu-tabs-trigger="tab2">Tab 2</button>
  </div>
  <div class="cu-tabs-content" data-cu-tabs-content="tab1">Panel 1</div>
  <div class="cu-tabs-content" data-cu-tabs-content="tab2" hidden>Panel 2</div>
</div>
```
