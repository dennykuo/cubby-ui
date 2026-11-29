---
{
  "name": "Number Input",
  "category": "forms",
  "interactive": true,
  "cssClasses": {
    "base": "cu-number-input"
  },
  "dataAttributes": {
    "container": "data-cu-number-input",
    "field": "data-cu-number-field",
    "decrement": "data-cu-number-decrement",
    "increment": "data-cu-number-increment"
  },
  "aria": [
    "spinbutton"
  ],
  "notes": "Use native <input type=\"number\"> with min/max/step. Buttons use data-cu-number-decrement / data-cu-number-increment. Give the buttons type=\"button\" so they do not submit a surrounding <form>, and an aria-label (icon-only buttons are otherwise announced as just \"button\"). Astro <NumberInput /> / Blade <x-cu.number-input /> label them \"Decrease\" / \"Increase\"; localize with decrementLabel / incrementLabel (Blade decrement-label / increment-label).",
  "example": "<div class=\"cu-number-input\" data-cu-number-input><button type=\"button\" class=\"cu-button cu-button-outline cu-button-icon-sm\" data-cu-number-decrement aria-label=\"Decrease\">−</button><input type=\"number\" class=\"cu-input\" data-cu-number-field min=\"0\" max=\"100\" value=\"0\" aria-label=\"Quantity\"><button type=\"button\" class=\"cu-button cu-button-outline cu-button-icon-sm\" data-cu-number-increment aria-label=\"Increase\">+</button></div>"
}
---
**Number Input** ⚡ Interactive
`data-cu-number-input` on container, `data-cu-number-field` on `<input>`, `data-cu-number-decrement` / `data-cu-number-increment` on buttons. Give the buttons `type="button"` so they never submit a surrounding `<form>`, and an `aria-label` when they only contain an icon. Astro `<NumberInput />` / Blade `<x-cu.number-input />` label them "Decrease" / "Increase"; localize with `decrementLabel` / `incrementLabel` (Blade `decrement-label="減少"` / `increment-label="增加"`).
```html
<div class="cu-number-input" data-cu-number-input>
  <button type="button" class="cu-button cu-button-outline cu-button-icon-sm" data-cu-number-decrement aria-label="Decrease">−</button>
  <input type="number" class="cu-input" data-cu-number-field min="0" max="100" step="1" value="0" aria-label="Quantity">
  <button type="button" class="cu-button cu-button-outline cu-button-icon-sm" data-cu-number-increment aria-label="Increase">+</button>
</div>
```
