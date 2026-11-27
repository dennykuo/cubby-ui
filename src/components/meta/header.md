---
{
  "name": "Header",
  "category": "layout",
  "interactive": true,
  "cssClasses": {
    "base": "cu-header",
    "parts": [
      "cu-header-inner",
      "cu-header-brand",
      "cu-header-nav",
      "cu-header-nav-start",
      "cu-header-nav-end",
      "cu-header-actions",
      "cu-header-mobile-nav",
      "cu-header-mobile-backdrop",
      "cu-header-mobile-header",
      "cu-header-mobile-content",
      "cu-header-mobile-close"
    ],
    "modifiers": [
      "cu-header-nav-sm",
      "cu-header-nav-md",
      "cu-header-nav-lg",
      "cu-header-nav-xl",
      "cu-header-mobile-nav-sm",
      "cu-header-mobile-nav-md",
      "cu-header-mobile-nav-lg",
      "cu-header-mobile-nav-xl",
      "cu-header-mobile-backdrop-sm",
      "cu-header-mobile-backdrop-md",
      "cu-header-mobile-backdrop-lg",
      "cu-header-mobile-backdrop-xl",
      "cu-header-mobile-toggle-sm",
      "cu-header-mobile-toggle-md",
      "cu-header-mobile-toggle-lg",
      "cu-header-mobile-toggle-xl"
    ]
  },
  "dataAttributes": [
    "data-cu-mobile-nav-trigger",
    "data-cu-mobile-nav",
    "data-cu-mobile-nav-panel",
    "data-cu-mobile-nav-close",
    "data-cu-mobile-nav-open",
    "data-cu-mobile-nav-clone"
  ],
  "aria": {
    "trigger": "aria-expanded, aria-label",
    "panel": "role=dialog, aria-modal=true, aria-label"
  },
  "notes": "cu-header-nav is always visible by default; add cu-header-nav-{sm|md|lg|xl} to hide below a breakpoint. cu-header-nav-start: nav aligned left (after brand). cu-header-nav-end: nav aligned right (before actions). Header is sticky by default. Mobile nav: slide-in panel from the right with backdrop, auto-clones desktop nav when data-cu-mobile-nav-clone is set. The panel/backdrop are display:none when closed (fully removed from the a11y tree, animated open via @starting-style) and carry the hidden attribute by default to prevent FOUC before CSS loads (JS removes it on open). Add cu-header-mobile-nav-{bp} + cu-header-mobile-backdrop-{bp} (matching the trigger's breakpoint) to fully remove them on desktop. Supports Escape key, backdrop click, scroll lock, focus management.",
  "example": "<header class=\"cu-header\"><div class=\"cu-header-inner\"><div class=\"cu-header-brand\">Logo</div><div class=\"cu-header-nav cu-header-nav-md\"><nav class=\"cu-nav\"><a class=\"cu-nav-item\" href=\"#\">Home</a></nav></div><div class=\"cu-header-actions\"><!-- buttons --><button data-cu-mobile-nav-trigger=\"main-nav\" class=\"cu-button cu-button-ghost cu-button-icon-sm cu-header-mobile-toggle-md\" aria-label=\"Open menu\" aria-expanded=\"false\">☰</button></div></div></header><div id=\"main-nav\" class=\"cu-header-mobile-backdrop cu-header-mobile-backdrop-md\" data-cu-mobile-nav hidden></div><nav id=\"main-nav-panel\" class=\"cu-header-mobile-nav cu-header-mobile-nav-md\" data-cu-mobile-nav-panel=\"main-nav\" data-cu-mobile-nav-clone role=\"dialog\" aria-modal=\"true\" aria-label=\"Navigation menu\" hidden><div class=\"cu-header-mobile-header\"><span>Brand</span><button data-cu-mobile-nav-close class=\"cu-header-mobile-close\" aria-label=\"Close menu\">✕</button></div><div class=\"cu-header-mobile-content\"></div></nav>"
}
---
**Header**
```html
<header class="cu-header">
  <div class="cu-header-inner">
    <div class="cu-header-brand"><!-- logo --></div>
    <nav class="cu-header-nav cu-header-nav-md"><!-- nav items --></nav>
    <div class="cu-header-actions">
      <!-- buttons -->
      <button data-cu-mobile-nav-trigger="main-nav" class="cu-button cu-button-ghost cu-button-icon-sm cu-header-mobile-toggle-md" aria-label="Open menu" aria-expanded="false">☰</button>
    </div>
  </div>
</header>
<!-- Mobile nav backdrop + panel (hidden attr prevents FOUC; -md removes them on desktop) -->
<div id="main-nav" class="cu-header-mobile-backdrop cu-header-mobile-backdrop-md" data-cu-mobile-nav hidden></div>
<nav id="main-nav-panel" class="cu-header-mobile-nav cu-header-mobile-nav-md"
     data-cu-mobile-nav-panel="main-nav" data-cu-mobile-nav-clone
     role="dialog" aria-modal="true" aria-label="Navigation menu" hidden>
  <div class="cu-header-mobile-header">
    <button data-cu-mobile-nav-close class="cu-header-mobile-close" aria-label="Close menu">✕</button>
  </div>
  <div class="cu-header-mobile-content"><!-- auto-cloned from cu-header-nav --></div>
</nav>
```
Nav breakpoint modifiers: `cu-header-nav-sm`, `cu-header-nav-md`, `cu-header-nav-lg`, `cu-header-nav-xl` — hide nav below that breakpoint (cu-header-nav alone is always visible)
Nav alignment variants: `cu-header-nav-start` (left, next to brand), `cu-header-nav-end` (right, next to actions)
Mobile nav classes: `cu-header-mobile-nav` (right-side slide-in panel, w-72), `cu-header-mobile-backdrop` (overlay, bg-foreground/30), `cu-header-mobile-header` (justify-end), `cu-header-mobile-content`, `cu-header-mobile-close`
Mobile nav breakpoint removal: `cu-header-mobile-nav-{sm|md|lg|xl}` + `cu-header-mobile-backdrop-{sm|md|lg|xl}` — fully hide (display:none) panel/backdrop at/above that breakpoint; match the trigger's breakpoint (default md)
Mobile nav trigger: `cu-header-mobile-toggle-{sm|md|lg|xl}` on the hamburger button hides it at/above that breakpoint (plain CSS — do not rely on Tailwind's `md:hidden`, which is not in the prebuilt CSS); omit it for an always-visible trigger
Mobile nav behavior: panel/backdrop are display:none when closed (removed from a11y tree, animated open via @starting-style + allow-discrete); add the `hidden` attribute to both by default to prevent FOUC before CSS loads (JS strips it on open)
Mobile nav attrs: `data-cu-mobile-nav-trigger="id"`, `data-cu-mobile-nav`, `data-cu-mobile-nav-panel="id"`, `data-cu-mobile-nav-close`, `data-cu-mobile-nav-clone` (auto-clone desktop nav)
