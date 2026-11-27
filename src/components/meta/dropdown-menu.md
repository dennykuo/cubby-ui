---
{
  "name": "Dropdown Menu",
  "category": "overlay",
  "interactive": true,
  "cssClasses": {
    "base": "cu-dropdown",
    "parts": [
      "cu-dropdown-content",
      "cu-dropdown-item",
      "cu-dropdown-label",
      "cu-dropdown-separator"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-dropdown",
    "trigger": "data-cu-dropdown-trigger",
    "content": "data-cu-dropdown-content",
    "keepOpen": "data-cu-menu-keep-open",
    "placement": "data-cu-placement"
  },
  "aria": [
    "aria-controls",
    "aria-expanded",
    "aria-haspopup",
    "menu",
    "menuitem",
    "separator"
  ],
  "notes": "Add hidden attribute to content initially. Closes on outside click. Keyboard (WAI-ARIA APG Menu Button): Enter / Space / ArrowDown on the trigger open the menu and focus the first item, ArrowUp the last; in the menu ArrowUp/ArrowDown (wrap), Home/End, type-ahead, Enter/Space activate, Escape closes and returns focus to the trigger, Tab closes. Items get tabindex=\"-1\" (one Tab stop: the trigger); disabled / aria-disabled=\"true\" items are skipped. Activating an item closes the menu and returns focus to the trigger; add data-cu-menu-keep-open to an item to keep the menu open. The panel opens in the top layer (Popover API, position: fixed at the trigger), so overflow containers (tables, scrollable dialogs) never clip it; it flips above when there is no room below and shifts to stay inside the viewport. data-cu-placement=\"top|bottom|top-end|bottom-end|top-start|bottom-start\" on the panel sets the preferred side/alignment; the side actually used is written to data-cu-side. Fires cu:dropdown:open / cu:dropdown:close; CubbyUI.get(el).open() / close() / toggle().",
  "example": "<div class=\"cu-dropdown\" data-cu-dropdown><button class=\"cu-button cu-button-outline\" data-cu-dropdown-trigger>Options</button><div class=\"cu-dropdown-content\" data-cu-dropdown-content hidden><button class=\"cu-dropdown-item\">Edit</button><div class=\"cu-dropdown-separator\"></div><button class=\"cu-dropdown-item\">Delete</button></div></div>"
}
---
**Dropdown Menu** ⚡ Interactive
```html
<div class="cu-dropdown" data-cu-dropdown>
  <button class="cu-button cu-button-outline" data-cu-dropdown-trigger>Options ▾</button>
  <div class="cu-dropdown-content" data-cu-dropdown-content hidden>
    <div class="cu-dropdown-label">Actions</div>
    <button class="cu-dropdown-item">Edit</button>
    <button class="cu-dropdown-item">Duplicate</button>
    <div class="cu-dropdown-separator"></div>
    <button class="cu-dropdown-item">Delete</button>
  </div>
</div>
```
Keyboard (APG Menu Button): Enter / Space / ↓ on the trigger open the menu with focus on the first item (↑: last); ↑ / ↓ / Home / End / type-ahead move, Enter / Space activate (the menu closes and focus returns to the trigger — add `data-cu-menu-keep-open` to keep it open), Escape closes, Tab closes.
Positioning: the panel opens in the top layer (never clipped by `overflow` containers) and flips above when needed; `data-cu-placement="bottom-end"` etc. on `data-cu-dropdown-content` sets the preferred side.
