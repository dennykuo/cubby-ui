---
{
  "name": "Command Palette",
  "category": "overlay",
  "interactive": true,
  "cssClasses": {
    "base": "cu-command",
    "parts": [
      "cu-command-input-wrapper",
      "cu-command-input-icon",
      "cu-command-input",
      "cu-command-list",
      "cu-command-group",
      "cu-command-group-heading",
      "cu-command-item",
      "cu-command-separator",
      "cu-command-shortcut",
      "cu-command-empty"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-command",
    "trigger": "data-cu-command-trigger",
    "input": "data-cu-command-input",
    "list": "data-cu-command-list",
    "group": "data-cu-command-group",
    "item": "data-cu-command-item",
    "value": "data-cu-command-value",
    "separator": "data-cu-command-separator",
    "empty": "data-cu-command-empty",
    "active": "data-cu-command-active"
  },
  "aria": [
    "dialog",
    "combobox",
    "listbox",
    "group",
    "option"
  ],
  "notes": "Uses native <dialog> with showModal(). Opens with Ctrl/Cmd+K globally. Supports keyboard navigation (ArrowUp/Down, Enter). Filters items by text content or data-cu-command-value. Groups auto-hide when all items are filtered out. Active item highlighted via data-cu-command-active attribute. Closes on backdrop click. Items are queried on demand: items added to / removed from data-cu-command-list after init (e.g. remote results) are filtered, navigable and get their ARIA immediately; CubbyUI.refresh() re-syncs them too.",
  "example": "<button data-cu-command-trigger=\"cmd\">Open Command</button><dialog id=\"cmd\" class=\"cu-command\" data-cu-command><div class=\"cu-command-input-wrapper\"><svg class=\"cu-command-input-icon\"><!-- search icon --></svg><input class=\"cu-command-input\" data-cu-command-input placeholder=\"Search...\"></div><div class=\"cu-command-list\" data-cu-command-list><div class=\"cu-command-group\" data-cu-command-group><div class=\"cu-command-group-heading\">Actions</div><button class=\"cu-command-item\" data-cu-command-item>New File</button></div></div><div class=\"cu-command-empty\" data-cu-command-empty hidden>No results.</div></dialog>"
}
---
**Command Palette** ⚡ Interactive — keyboard-driven command search overlay, uses native `<dialog>`
Classes: `cu-command` (dialog container, centered, max-w-lg), `cu-command-input-wrapper` (search bar row with border-bottom), `cu-command-input-icon` (search icon), `cu-command-input` (text input), `cu-command-list` (scrollable results), `cu-command-group` (group container), `cu-command-group-heading` (group label), `cu-command-item` (selectable row), `cu-command-separator` (divider), `cu-command-shortcut` (right-aligned shortcut text), `cu-command-empty` (no results message)
Active item: `data-cu-command-active` attribute highlights item.
A11y (APG combobox + listbox, set by JS): input `role="combobox"` + `aria-controls` / `aria-autocomplete="list"` / `aria-expanded="true"` / `aria-activedescendant` (active item); list `role="listbox"`, groups `role="group"` labelled by their `cu-command-group-heading`, items `role="option"` + `aria-selected` (ids auto-generated). Items may be `<a href>`: Enter still clicks (navigates) the active item.
Data attributes (required for filtering / keyboard navigation): `data-cu-command` (on `<dialog>`), `data-cu-command-input`, `data-cu-command-list`, `data-cu-command-group`, `data-cu-command-item` (optional `data-cu-command-value` = search text), `data-cu-command-separator`, `data-cu-command-empty` (add `hidden`; shown when nothing matches). Open with `data-cu-command-trigger="<dialog id>"` on a button or Ctrl / Cmd + K. Items are queried on demand — items added to / removed from `data-cu-command-list` after init (e.g. remote search results) are filtered, navigable and get ARIA immediately; `CubbyUI.refresh()` re-syncs them too.
```html
<button type="button" class="cu-button cu-button-outline" data-cu-command-trigger="command-menu">Search… <kbd class="cu-kbd cu-kbd-sm">⌘K</kbd></button>

<dialog id="command-menu" class="cu-command" data-cu-command aria-label="Command menu">
  <div class="cu-command-input-wrapper">
    <svg class="cu-command-input-icon" aria-hidden="true"><!-- search icon --></svg>
    <input class="cu-command-input" data-cu-command-input placeholder="Type a command or search..." aria-label="Search commands">
  </div>
  <div class="cu-command-list" data-cu-command-list>
    <div class="cu-command-group" data-cu-command-group>
      <div class="cu-command-group-heading">Suggestions</div>
      <button type="button" class="cu-command-item" data-cu-command-item>
        Calendar
        <span class="cu-command-shortcut"><kbd class="cu-kbd cu-kbd-sm">⌘K</kbd></span>
      </button>
      <button type="button" class="cu-command-item" data-cu-command-item>Search</button>
    </div>
    <div class="cu-command-separator" data-cu-command-separator></div>
    <div class="cu-command-group" data-cu-command-group>
      <div class="cu-command-group-heading">Settings</div>
      <button type="button" class="cu-command-item" data-cu-command-item data-cu-command-value="profile account">Profile</button>
    </div>
  </div>
  <div class="cu-command-empty" data-cu-command-empty hidden>No results found.</div>
</dialog>
```
