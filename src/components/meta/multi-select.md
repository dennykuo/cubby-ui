---
{
  "name": "Multi Select",
  "category": "forms",
  "interactive": true,
  "cssClasses": {
    "base": "cu-multi-select",
    "parts": [
      "cu-multi-select-control",
      "cu-multi-select-tags",
      "cu-multi-select-placeholder",
      "cu-multi-select-trigger",
      "cu-multi-select-content",
      "cu-multi-select-input",
      "cu-multi-select-item",
      "cu-multi-select-item-active",
      "cu-multi-select-tag",
      "cu-multi-select-tag-remove"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-multi-select",
    "trigger": "data-cu-multi-select-trigger",
    "content": "data-cu-multi-select-content",
    "input": "data-cu-multi-select-input",
    "list": "data-cu-multi-select-list",
    "item": "data-cu-multi-select-item",
    "tags": "data-cu-multi-select-tags",
    "placeholder": "data-cu-multi-select-placeholder",
    "empty": "data-cu-multi-select-empty",
    "value": "data-cu-value",
    "debounce": "data-cu-multi-select-debounce",
    "removeText": "data-cu-multi-select-remove-text"
  },
  "aria": [
    "combobox",
    "listbox",
    "option"
  ],
  "notes": "Each item needs data-cu-value for tag rendering. Add hidden to content initially. Search filters on every keystroke by default; optional data-cu-multi-select-debounce=\"300\" on the root delays filtering by N ms (clearing the query, arrow keys and Enter apply pending filtering immediately). Fires cu:multi-select:change ({ selected }) on selection and cu:multi-select:search ({ query }) when the applied query changes (hook remote search here). The trigger must be a <button type=\"button\"> (a <div> trigger cannot be focused or opened with the keyboard). Structure: cu-multi-select-control (the box) holds data-cu-multi-select-tags and the trigger as siblings — tags get their own remove <button type=\"button\">, so never nest the tags inside the trigger (older markup that does is restructured on init); keep the placeholder in the trigger and the tags container empty. Clicking empty space in the control opens the panel. Removing a tag from the keyboard focuses the next tag's remove button, or the trigger after the last. With a search input the trigger stays a button named by its text, so while tags hide the placeholder it keeps that text as its name (aria-labelledby), unless it has aria-label / aria-labelledby / <label for>. Pre-select items with cu-multi-select-item-active; tags are rendered by JS. Each tag's remove button is named from data-cu-multi-select-remove-text on the root (default \"Remove {label}\"). Events are cu:multi-select:change / cu:multi-select:search / cu:multi-select:open / cu:multi-select:close (the legacy names cu:multiselect:change / cu:multiselect:search are still dispatched alongside until 1.0). The options panel opens in the top layer (Popover API, position: fixed at the trigger), so overflow containers (tables, scrollable dialogs) never clip it; it flips above when there is no room below and shifts to stay inside the viewport. data-cu-placement=\"top|bottom|top-end|bottom-end|top-start|bottom-start\" on the panel sets the preferred side/alignment; the side actually used is written to data-cu-side. The panel width follows the control.",
  "example": "<div class=\"cu-multi-select\" data-cu-multi-select><div class=\"cu-multi-select-control\"><div class=\"cu-multi-select-tags\" data-cu-multi-select-tags></div><button type=\"button\" class=\"cu-multi-select-trigger\" data-cu-multi-select-trigger><span class=\"cu-multi-select-placeholder\" data-cu-multi-select-placeholder>Select frameworks...</span><svg class=\"cu-multi-select-icon\" aria-hidden=\"true\"><!-- chevrons icon --></svg></button></div><div class=\"cu-multi-select-content\" data-cu-multi-select-content hidden><div class=\"cu-multi-select-search\"><input class=\"cu-multi-select-input\" data-cu-multi-select-input placeholder=\"Search...\" aria-label=\"Search frameworks\"></div><div class=\"cu-multi-select-list\" data-cu-multi-select-list><div class=\"cu-multi-select-empty\" data-cu-multi-select-empty hidden>No results found.</div><div class=\"cu-multi-select-item\" data-cu-multi-select-item data-cu-value=\"react\">React</div><div class=\"cu-multi-select-item cu-multi-select-item-active\" data-cu-multi-select-item data-cu-value=\"vue\">Vue</div><div class=\"cu-multi-select-item\" data-cu-multi-select-item data-cu-value=\"svelte\">Svelte</div></div></div></div>"
}
---
**Multi Select** ⚡ Interactive — multiple selection with tags
Key data attributes: `data-cu-multi-select`, `data-cu-multi-select-trigger`, `data-cu-multi-select-content`, `data-cu-multi-select-input`, `data-cu-multi-select-item` (with `data-cu-value`), `data-cu-multi-select-tags`, `data-cu-multi-select-placeholder`, `data-cu-multi-select-list`, `data-cu-multi-select-empty`
Search debounce (optional): `data-cu-multi-select-debounce="300"` on the root delays filtering until typing pauses for N ms (default: filter on every keystroke). Clearing the query, arrow keys and Enter apply pending filtering immediately. Events: `cu:multi-select:change` (`{ selected }`), `cu:multi-select:search` (`{ query }`, fired when the applied query changes — use it for remote search).
Trigger: a `<button type="button">` — a `<div>` trigger cannot be focused or opened with the keyboard. Pre-select items with `cu-multi-select-item-active`; selected tags (with remove buttons) are rendered by JS into `data-cu-multi-select-tags`.
Structure: `cu-multi-select-control` (the box) holds the tags container `data-cu-multi-select-tags` and the trigger `<button>` as SIBLINGS — tags carry their own remove `<button type="button">`, so never put the tags inside the trigger (markup from earlier versions that does is restructured on init). The placeholder lives in the trigger; leave the tags container empty (JS renders tags, it collapses while empty). Clicking empty space in the control opens the panel.
A11y: same combobox ARIA as Combobox (search input, or the trigger when there is none, owns `aria-activedescendant`). Generated tag remove buttons are named "Remove {label}"; localize with `data-cu-multi-select-remove-text="移除 {label}"` on the root (`{label}` = item text). Remove buttons precede the trigger in Tab order; removing one from the keyboard focuses the next tag's remove button, or the trigger after the last. With a search input the trigger stays a button named by its text, so while tags hide the placeholder it keeps that text as its name (`aria-labelledby`), unless it has `aria-label` / `aria-labelledby` / `<label for>` (without a search input the trigger is a select-only combobox and, like Combobox, gets the placeholder text as its `aria-label`).
```html
<div class="cu-multi-select" data-cu-multi-select>
  <div class="cu-multi-select-control">
    <div class="cu-multi-select-tags" data-cu-multi-select-tags></div>
    <button type="button" class="cu-multi-select-trigger" data-cu-multi-select-trigger>
      <span class="cu-multi-select-placeholder" data-cu-multi-select-placeholder>Select options...</span>
      <svg class="cu-multi-select-icon" aria-hidden="true"><!-- chevrons icon --></svg>
    </button>
  </div>
  <div class="cu-multi-select-content" data-cu-multi-select-content hidden>
    <div class="cu-multi-select-search">
      <input class="cu-multi-select-input" data-cu-multi-select-input placeholder="Search..." aria-label="Search options">
    </div>
    <div class="cu-multi-select-list" data-cu-multi-select-list>
      <div class="cu-multi-select-empty" data-cu-multi-select-empty hidden>No results</div>
      <div class="cu-multi-select-item" data-cu-multi-select-item data-cu-value="opt1">Option 1</div>
      <div class="cu-multi-select-item" data-cu-multi-select-item data-cu-value="opt2">Option 2</div>
    </div>
  </div>
</div>
```
