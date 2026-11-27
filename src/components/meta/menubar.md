---
{
  "name": "Menubar",
  "category": "navigation",
  "interactive": true,
  "cssClasses": {
    "base": "cu-menubar",
    "parts": [
      "cu-menubar-menu",
      "cu-menubar-trigger",
      "cu-menubar-content",
      "cu-menubar-item",
      "cu-menubar-separator",
      "cu-menubar-label",
      "cu-menubar-shortcut"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-menubar",
    "menu": "data-cu-menubar-menu",
    "trigger": "data-cu-menubar-trigger",
    "content": "data-cu-menubar-content"
  },
  "aria": [
    "aria-controls",
    "aria-expanded",
    "aria-haspopup",
    "menu",
    "menubar",
    "menuitem",
    "separator"
  ],
  "notes": "Add hidden to content initially. Hover between open menus automatically switches. ARIA (set by JS, WAI-ARIA APG Menubar): root role=\"menubar\", triggers role=\"menuitem\" with aria-haspopup / aria-expanded, panels role=\"menu\", items role=\"menuitem\", separators role=\"separator\"; only one trigger is in the Tab order (roving tabindex). Keyboard on the bar: ArrowLeft/ArrowRight move between triggers (wrap; switch the open menu), Home/End, ArrowDown/Enter/Space open the menu and focus its first item, ArrowUp its last. In a menu: ArrowUp/ArrowDown/Home/End/type-ahead, ArrowLeft/ArrowRight open the adjacent menu, Escape closes and returns focus to the trigger, Tab closes. Activating an item closes the menu (data-cu-menu-keep-open keeps it open). The panel opens in the top layer (Popover API, position: fixed at the menu trigger), so overflow containers (tables, scrollable dialogs) never clip it; it flips above when there is no room below and shifts to stay inside the viewport. data-cu-placement=\"top|bottom|top-end|bottom-end|top-start|bottom-start\" on the panel sets the preferred side/alignment; the side actually used is written to data-cu-side. Fires cu:menubar:open / cu:menubar:close with detail.menu.",
  "example": "<div class=\"cu-menubar\" data-cu-menubar><div class=\"cu-menubar-menu\" data-cu-menubar-menu><button class=\"cu-menubar-trigger\" data-cu-menubar-trigger>File</button><div class=\"cu-menubar-content\" data-cu-menubar-content hidden><button class=\"cu-menubar-item\">New</button></div></div></div>"
}
---
**Menubar** ⚡ Interactive — top-level menu bar with sub-menus
```html
<div class="cu-menubar" data-cu-menubar>
  <div class="cu-menubar-menu" data-cu-menubar-menu>
    <button class="cu-menubar-trigger" data-cu-menubar-trigger>File</button>
    <div class="cu-menubar-content" data-cu-menubar-content hidden>
      <button class="cu-menubar-item">New</button>
      <button class="cu-menubar-item">Open</button>
      <div class="cu-menubar-separator"></div>
      <button class="cu-menubar-item">
        Save <span class="cu-menubar-shortcut">⌘S</span>
      </button>
    </div>
  </div>
</div>
```
Keyboard (APG Menubar): ← / → between menus, ↓ / Enter / Space open and focus the first item, ↑ the last; inside a menu ↑ / ↓ / Home / End / type-ahead, ← / → open the adjacent menu, Escape closes and returns focus to the trigger. Roles (menubar / menuitem / menu / separator) are added by JS; give the root an `aria-label`.
