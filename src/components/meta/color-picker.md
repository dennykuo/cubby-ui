---
{
  "name": "Color Picker",
  "category": "forms",
  "interactive": true,
  "cssClasses": {
    "base": "cu-color-picker",
    "parts": [
      "cu-color-picker-saturation",
      "cu-color-picker-saturation-pointer",
      "cu-color-picker-hue",
      "cu-color-picker-hue-pointer",
      "cu-color-picker-controls",
      "cu-color-picker-preview",
      "cu-color-picker-input",
      "cu-color-picker-swatches",
      "cu-color-picker-swatch"
    ]
  },
  "dataAttributes": {
    "container": "data-cu-color-picker",
    "saturation": "data-cu-color-picker-saturation",
    "saturationPointer": "data-cu-color-picker-saturation-pointer",
    "hue": "data-cu-color-picker-hue",
    "huePointer": "data-cu-color-picker-hue-pointer",
    "preview": "data-cu-color-picker-preview",
    "input": "data-cu-color-picker-input",
    "hidden": "data-cu-color-picker-hidden",
    "swatch": "data-cu-color-picker-swatch",
    "value": "data-cu-color-picker-value"
  },
  "aria": [
    "slider"
  ],
  "notes": "HSV-based color picker with saturation panel, hue slider, hex input, and optional preset swatches. Supports drag interaction on saturation panel and hue bar. Initial value via data-cu-color-picker-value or hidden input value. Swatch colors set via data-cu-color-picker-swatch attribute. Keyboard: the saturation panel and hue bar become focusable role=\"slider\" (default names \"Saturation and brightness\" / \"Hue\", override with aria-label). Saturation panel: Left/Right saturation ±1%, Up/Down brightness ±1% (Shift ×10), PageUp/PageDown brightness ±10%, Home/End saturation 0/100%. Hue: Left/Down −1°, Right/Up +1° (Shift ×10), PageUp/PageDown ±10°, Home/End 0°/360°. Fires cu:color-picker:change ({ value: \"#rrggbb\" }, bubbles) whenever the user changes the color (continuously while dragging; not on init).",
  "example": "<div class=\"cu-color-picker\" data-cu-color-picker data-cu-color-picker-value=\"#3b82f6\"><div class=\"cu-color-picker-saturation\" data-cu-color-picker-saturation><div class=\"cu-color-picker-saturation-pointer\" data-cu-color-picker-saturation-pointer></div></div><div class=\"cu-color-picker-hue\" data-cu-color-picker-hue><div class=\"cu-color-picker-hue-pointer\" data-cu-color-picker-hue-pointer></div></div><div class=\"cu-color-picker-controls\"><div class=\"cu-color-picker-preview\" data-cu-color-picker-preview></div><input class=\"cu-color-picker-input\" data-cu-color-picker-input></div></div>"
}
---
**Color Picker** ⚡ Interactive — HSV saturation panel + hue slider + hex input + preset swatches
Classes: `cu-color-picker` (container, popover-styled), `cu-color-picker-saturation` (SV panel, crosshair cursor), `cu-color-picker-saturation-pointer` (draggable dot), `cu-color-picker-hue` (rainbow gradient bar), `cu-color-picker-hue-pointer` (draggable dot), `cu-color-picker-controls` (preview + input row), `cu-color-picker-preview` (color swatch), `cu-color-picker-input` (hex text field), `cu-color-picker-swatches` (grid container), `cu-color-picker-swatch` (individual swatch button)
Data attributes: `data-cu-color-picker`, `data-cu-color-picker-value`, `data-cu-color-picker-saturation`, `data-cu-color-picker-saturation-pointer`, `data-cu-color-picker-hue`, `data-cu-color-picker-hue-pointer`, `data-cu-color-picker-preview`, `data-cu-color-picker-input`, `data-cu-color-picker-hidden`, `data-cu-color-picker-swatch`
Keyboard (set by JS): the saturation panel and hue bar become focusable `role="slider"` (default names "Saturation and brightness" / "Hue"; override with `aria-label`). Saturation panel: ← / → saturation ±1%, ↑ / ↓ brightness ±1% (Shift ×10), Page Up / Page Down brightness ±10%, Home / End saturation 0 / 100%. Hue: ← / ↓ −1°, → / ↑ +1° (Shift ×10), Page Up / Page Down ±10°, Home / End 0° / 360°.
Event: `cu:color-picker:change` (`detail.value` = "#rrggbb", bubbles) on the root whenever the user changes the color — continuously while dragging, keyboard, valid hex input, swatches; not on init.
```html
<div class="cu-color-picker" data-cu-color-picker data-cu-color-picker-value="#ff0000">
  <div class="cu-color-picker-saturation" data-cu-color-picker-saturation>
    <div class="cu-color-picker-saturation-pointer" data-cu-color-picker-saturation-pointer></div>
  </div>
  <div class="cu-color-picker-hue" data-cu-color-picker-hue>
    <div class="cu-color-picker-hue-pointer" data-cu-color-picker-hue-pointer></div>
  </div>
  <div class="cu-color-picker-controls">
    <div class="cu-color-picker-preview" data-cu-color-picker-preview></div>
    <input type="text" class="cu-color-picker-input" data-cu-color-picker-input value="#ff0000" maxlength="7">
  </div>
  <input type="hidden" data-cu-color-picker-hidden value="#ff0000">
  <div class="cu-color-picker-swatches">
    <button type="button" class="cu-color-picker-swatch" data-cu-color-picker-swatch="#ef4444" style="background-color: #ef4444;" aria-label="Select #ef4444"></button>
  </div>
</div>
```
