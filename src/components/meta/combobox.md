---
{
  "name": "Combobox",
  "category": "forms",
  "interactive": true,
  "cssClasses": {
    "base": "cu-combobox",
    "parts": [
      "cu-combobox-trigger",
      "cu-combobox-trigger-placeholder",
      "cu-combobox-content",
      "cu-combobox-input",
      "cu-combobox-item",
      "cu-combobox-item-active"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-combobox",
    "trigger": "data-cu-combobox-trigger",
    "value": "data-cu-combobox-value",
    "content": "data-cu-combobox-content",
    "input": "data-cu-combobox-input",
    "list": "data-cu-combobox-list",
    "item": "data-cu-combobox-item",
    "empty": "data-cu-combobox-empty",
    "debounce": "data-cu-combobox-debounce"
  },
  "aria": [
    "combobox",
    "listbox",
    "option"
  ],
  "notes": "Add hidden attribute to content initially. Active item gets cu-combobox-item-active class. Shares listbox CSS with Multi Select. Search filters on every keystroke by default; optional data-cu-combobox-debounce=\"300\" on the root delays filtering by N ms (clearing the query, arrow keys and Enter apply pending filtering immediately). Fires cu:combobox:change ({ value, item }) on selection and cu:combobox:search ({ query }) when the applied query changes (hook remote search here: replace the data-cu-combobox-item elements with the results — items added after init get option semantics and update the empty state; keep data-cu-combobox-empty in the list). The trigger must be a <button type=\"button\"> (keyboard focusable, never submits a surrounding form). The panel opens in the top layer (Popover API, position: fixed at the trigger), so overflow containers (tables, scrollable dialogs) never clip it; it flips above when there is no room below and shifts to stay inside the viewport. data-cu-placement=\"top|bottom|top-end|bottom-end|top-start|bottom-start\" on the panel sets the preferred side/alignment; the side actually used is written to data-cu-side. Fires cu:combobox:open / cu:combobox:close. The panel width follows the trigger.",
  "example": "<div class=\"cu-combobox\" data-cu-combobox><button type=\"button\" class=\"cu-combobox-trigger\" data-cu-combobox-trigger><span data-cu-combobox-value class=\"cu-combobox-trigger-placeholder\">Select framework...</span><svg class=\"cu-combobox-trigger-icon\" aria-hidden=\"true\"><!-- chevrons icon --></svg></button><div class=\"cu-combobox-content\" data-cu-combobox-content hidden><div class=\"cu-combobox-search\"><input class=\"cu-combobox-input\" data-cu-combobox-input placeholder=\"Search...\" aria-label=\"Search frameworks\"></div><div class=\"cu-combobox-list\" data-cu-combobox-list><div class=\"cu-combobox-empty\" data-cu-combobox-empty hidden>No results found.</div><div class=\"cu-combobox-item\" data-cu-combobox-item data-cu-value=\"astro\">Astro</div><div class=\"cu-combobox-item\" data-cu-combobox-item data-cu-value=\"svelte\">Svelte</div><div class=\"cu-combobox-item\" data-cu-combobox-item data-cu-value=\"vue\">Vue</div></div></div></div>"
}
---
**Combobox** ⚡ Interactive — searchable select
Key data attributes: `data-cu-combobox`, `data-cu-combobox-trigger`, `data-cu-combobox-content`, `data-cu-combobox-input`, `data-cu-combobox-item`, `data-cu-combobox-value`, `data-cu-combobox-empty`, `data-cu-combobox-list`
Active item: add `cu-combobox-item-active` class to pre-selected item.
Trigger: a `<button type="button">` (keyboard focusable; never submits a surrounding `<form>`).
Search debounce (optional): `data-cu-combobox-debounce="300"` on the root delays filtering until typing pauses for N ms (default: filter on every keystroke). Clearing the query, arrow keys and Enter apply pending filtering immediately. Events: `cu:combobox:change` (`{ value, item }`), `cu:combobox:search` (`{ query }`, fired when the applied query changes — use it for remote search).
Remote search: on `cu:combobox:search`, remove the `data-cu-combobox-item` elements (keep `data-cu-combobox-empty` in the list) and append the results; items added after init get `role="option"` and the empty state updates automatically, and keyboard navigation / selection work on them. Drop responses that arrive after a newer query.
A11y (APG combobox, set by JS): the search input gets `role="combobox"`, `aria-controls` (listbox id), `aria-autocomplete="list"`, `aria-expanded="true"` and `aria-activedescendant` → the keyboard-highlighted option (ids auto-generated; cleared when filtered out or closed). Without a search input the trigger becomes `role="combobox"` (select-only combobox) and owns `aria-activedescendant` — name it with `aria-label` or `<label for>` (if it has neither, JS uses the placeholder text as its `aria-label`).
```html
<div class="cu-combobox" data-cu-combobox>
  <button type="button" class="cu-combobox-trigger" data-cu-combobox-trigger>
    <span data-cu-combobox-value class="cu-combobox-trigger-placeholder">Select...</span>
  </button>
  <div class="cu-combobox-content" data-cu-combobox-content hidden>
    <input class="cu-combobox-input" data-cu-combobox-input placeholder="Search...">
    <ul data-cu-combobox-list>
      <li class="cu-combobox-item" data-cu-combobox-item>Option 1</li>
      <li class="cu-combobox-item" data-cu-combobox-item>Option 2</li>
    </ul>
    <div data-cu-combobox-empty hidden>No results</div>
  </div>
</div>
```
