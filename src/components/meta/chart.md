---
{
  "name": "Chart",
  "category": "dataDisplay",
  "interactive": false,
  "cssClasses": {
    "base": "cu-chart",
    "variants": [
      "cu-chart-flat",
      "cu-chart-ghost"
    ],
    "parts": [
      "cu-chart-header",
      "cu-chart-header-content",
      "cu-chart-title",
      "cu-chart-description",
      "cu-chart-value",
      "cu-chart-actions",
      "cu-chart-body",
      "cu-chart-canvas",
      "cu-chart-footer"
    ],
    "modifiers": [
      "cu-chart-body-split"
    ],
    "canvasSizes": [
      "cu-chart-canvas-sm",
      "cu-chart-canvas-lg",
      "cu-chart-canvas-square"
    ],
    "legend": [
      "cu-chart-legend",
      "cu-chart-legend-center",
      "cu-chart-legend-vertical",
      "cu-chart-legend-item",
      "cu-chart-legend-item-inactive",
      "cu-chart-legend-value"
    ],
    "swatch": [
      "cu-chart-swatch",
      "cu-chart-swatch-dot",
      "cu-chart-swatch-line"
    ],
    "colors": [
      "cu-chart-color-1",
      "cu-chart-color-2",
      "cu-chart-color-3",
      "cu-chart-color-4",
      "cu-chart-color-5"
    ],
    "tooltip": [
      "cu-chart-tooltip",
      "cu-chart-tooltip-label",
      "cu-chart-tooltip-item",
      "cu-chart-tooltip-value"
    ],
    "svg": [
      "cu-chart-grid",
      "cu-chart-axis",
      "cu-chart-axis-line"
    ],
    "states": [
      "cu-chart-empty",
      "cu-chart-empty-title",
      "cu-chart-empty-description",
      "cu-chart-loading",
      "cu-chart-loading-bar"
    ]
  },
  "tokens": [
    "--color-chart-1",
    "--color-chart-2",
    "--color-chart-3",
    "--color-chart-4",
    "--color-chart-5"
  ],
  "aria": [
    "img"
  ],
  "notes": "Wrapper styles for charts drawn by an external library (Chart.js, ECharts, ...) or inline SVG; Cubby UI ships no charting JS. Series colors come from --color-chart-1 ~ --color-chart-5 (fixed order, redefined under .dark); read them with getComputedStyle(document.documentElement).getPropertyValue('--color-chart-1') and re-render when the .dark class toggles. cu-chart-canvas is position:relative with an explicit height (h-64; -sm h-48, -lg h-80, -square for pie/donut) as Chart.js expects with maintainAspectRatio:false. cu-chart-color-N sets currentColor so swatches and SVG marks (fill/stroke=\"currentColor\") share the palette. cu-chart-empty / cu-chart-loading are absolutely positioned inside cu-chart-canvas; cu-chart-loading-bar heights vary automatically via :nth-child. cu-chart-tooltip is unpositioned (set left/top yourself, e.g. in a Chart.js external tooltip handler). A11y: Give the <canvas> / <svg> role=\"img\" and an aria-label summarising the data (or provide a table view). Set aria-busy=\"true\" on cu-chart-canvas while cu-chart-loading is shown. Legend swatches are aria-hidden; toggleable legend items are <button aria-pressed>. In forced colors (Windows High Contrast) canvas pixels and SVG series keep their colours, so cu-chart-swatch keeps the series colour as well (forced-color-adjust: none, plus a text-colour border) while grid / axis / tick labels and loading bars switch to system colours; always label each series in text.",
  "example": "<div class=\"cu-chart\"><div class=\"cu-chart-header\"><div class=\"cu-chart-header-content\"><h3 class=\"cu-chart-title\">Revenue</h3><p class=\"cu-chart-description\">Jan – Jun 2026</p></div></div><div class=\"cu-chart-body\"><div class=\"cu-chart-canvas\"><canvas id=\"revenue\" role=\"img\" aria-label=\"Monthly revenue\"></canvas></div><div class=\"cu-chart-legend cu-chart-legend-center\"><span class=\"cu-chart-legend-item\"><span class=\"cu-chart-swatch cu-chart-color-1\"></span>Desktop</span><span class=\"cu-chart-legend-item\"><span class=\"cu-chart-swatch cu-chart-color-2\"></span>Mobile</span></div></div></div>"
}
---
**Chart** — wrapper styles for charts drawn by an external library (Chart.js, ECharts, …) or inline SVG; no charting JS is shipped
Classes: `cu-chart` (card), `cu-chart-flat`, `cu-chart-ghost`, `cu-chart-header`, `cu-chart-header-content`, `cu-chart-title`, `cu-chart-description`, `cu-chart-value` (headline number), `cu-chart-actions`, `cu-chart-body`, `cu-chart-body-split` (canvas + legend side by side), `cu-chart-canvas` (relative, h-64), `cu-chart-canvas-sm` (h-48) / `cu-chart-canvas-lg` (h-80) / `cu-chart-canvas-square` (pie / donut), `cu-chart-footer`
Legend: `cu-chart-legend` (+ `-center` / `-vertical`), `cu-chart-legend-item` (as `<button aria-pressed>` for toggling), `cu-chart-legend-item-inactive`, `cu-chart-legend-value`, `cu-chart-swatch` (+ `-dot` / `-line`)
Colors: `cu-chart-color-1` … `cu-chart-color-5` set `currentColor` from `--color-chart-1` … `--color-chart-5` (use on swatches and SVG marks with `fill="currentColor"` / `stroke="currentColor"`)
Tooltip: `cu-chart-tooltip`, `cu-chart-tooltip-label`, `cu-chart-tooltip-item`, `cu-chart-tooltip-value` (unpositioned; set left/top in your library's tooltip callback)
Inline SVG helpers: `cu-chart-grid` (dashed gridline), `cu-chart-axis-line` (baseline), `cu-chart-axis` (tick labels)
States (inside `cu-chart-canvas`): `cu-chart-empty` + `cu-chart-empty-title` / `cu-chart-empty-description`; `cu-chart-loading` + `cu-chart-loading-bar` (set `aria-busy="true"` on the canvas)
Chart.js: `getComputedStyle(document.documentElement).getPropertyValue("--color-chart-1")`, `maintainAspectRatio: false`, `plugins.legend.display: false`; re-apply colors when `.dark` toggles.
Forced colors (Windows High Contrast): `<canvas>` pixels and inline SVG series keep their colours, so `cu-chart-swatch` keeps the series colour too (`forced-color-adjust: none`, plus a text-colour border); grid / axis / tick labels and loading bars switch to system colours. Colour is still the only link between swatch and series — always label each series in text (legend label, `cu-chart-legend-value`, or a table view).
```html
<div class="cu-chart">
  <div class="cu-chart-header">
    <div class="cu-chart-header-content">
      <h3 class="cu-chart-title">Visitors</h3>
      <p class="cu-chart-description">January – June 2026</p>
    </div>
  </div>
  <div class="cu-chart-body">
    <div class="cu-chart-canvas">
      <canvas id="visitors-chart" role="img" aria-label="Monthly visitors by device"></canvas>
    </div>
    <div class="cu-chart-legend cu-chart-legend-center">
      <span class="cu-chart-legend-item"><span class="cu-chart-swatch cu-chart-color-1"></span>Desktop</span>
      <span class="cu-chart-legend-item"><span class="cu-chart-swatch cu-chart-color-2"></span>Mobile</span>
    </div>
  </div>
</div>
```
