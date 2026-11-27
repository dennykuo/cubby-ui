---
{
  "name": "Date Picker",
  "category": "forms",
  "interactive": true,
  "cssClasses": {
    "calendar": {
      "base": "cu-calendar",
      "parts": [
        "cu-calendar-header",
        "cu-calendar-title",
        "cu-calendar-nav",
        "cu-calendar-weekdays",
        "cu-calendar-weekday",
        "cu-calendar-grid",
        "cu-calendar-week",
        "cu-calendar-day"
      ],
      "states": [
        "cu-calendar-day-today",
        "cu-calendar-day-selected",
        "cu-calendar-day-outside",
        "cu-calendar-day-disabled"
      ]
    },
    "picker": {
      "base": "cu-date-picker",
      "parts": [
        "cu-date-picker-trigger",
        "cu-date-picker-trigger-icon",
        "cu-date-picker-trigger-placeholder",
        "cu-date-picker-content"
      ]
    }
  },
  "dataAttributes": {
    "calendar": "data-cu-calendar",
    "calendarTitle": "data-cu-calendar-title",
    "calendarPrev": "data-cu-calendar-prev",
    "calendarNext": "data-cu-calendar-next",
    "calendarGrid": "data-cu-calendar-grid",
    "calendarMin": "data-cu-calendar-min",
    "calendarMax": "data-cu-calendar-max",
    "calendarLocale": "data-cu-calendar-locale",
    "picker": "data-cu-date-picker",
    "pickerTrigger": "data-cu-date-picker-trigger",
    "pickerContent": "data-cu-date-picker-content",
    "pickerValue": "data-cu-date-picker-value",
    "pickerInput": "data-cu-date-picker-input"
  },
  "aria": [
    "dialog",
    "grid",
    "row",
    "gridcell"
  ],
  "notes": "Two components: standalone Calendar ([data-cu-calendar]) and Date Picker (trigger + popover calendar). The calendar needs data-cu-calendar-title and data-cu-calendar-grid (day buttons are rendered by JS — leave the grid empty) plus optional data-cu-calendar-prev / data-cu-calendar-next; inside a Date Picker the calendar must also carry data-cu-calendar. Keyboard: arrow keys move by day / week (crossing months), Home / End jump to the first / last day of the month, Enter / Space select. Date constraints via data-cu-calendar-min / data-cu-calendar-max (YYYY-MM-DD). Date Picker shows the formatted date (YYYY/MM/DD) in data-cu-date-picker-value and stores the ISO date (YYYY-MM-DD) in the hidden input[data-cu-date-picker-input], dispatching a bubbling change event on it after each selection; a preset value on that input opens the calendar on that month. Use type=\"button\" on the trigger and nav buttons so they do not submit a surrounding <form>. Day buttons get full-date accessible names and the month title is formatted in the same locale (data-cu-calendar-locale, else the nearest lang, else en-US); the weekday row is static markup to write in the page language. The day grid has a single Tab stop (roving tabindex); opening the Date Picker focuses the selected date, else today. The panel opens in the top layer (Popover API, position: fixed at the trigger), so overflow containers (tables, scrollable dialogs) never clip it; it flips above when there is no room below and shifts to stay inside the viewport. data-cu-placement=\"top|bottom|top-end|bottom-end|top-start|bottom-start\" on the panel sets the preferred side/alignment; the side actually used is written to data-cu-side. Fires cu:date-picker:open / cu:date-picker:close and cu:date-picker:change { value (YYYY-MM-DD), date }.",
  "example": "<div class=\"cu-date-picker\" data-cu-date-picker><button type=\"button\" class=\"cu-date-picker-trigger\" data-cu-date-picker-trigger><svg class=\"cu-date-picker-trigger-icon\" aria-hidden=\"true\"><!-- calendar icon --></svg><span data-cu-date-picker-value class=\"cu-date-picker-trigger-placeholder\">Pick a date</span></button><input type=\"hidden\" name=\"date\" data-cu-date-picker-input><div class=\"cu-date-picker-content\" data-cu-date-picker-content><div class=\"cu-calendar\" data-cu-calendar><div class=\"cu-calendar-header\"><button type=\"button\" class=\"cu-calendar-nav\" data-cu-calendar-prev aria-label=\"Previous month\">&#8249;</button><span class=\"cu-calendar-title\" data-cu-calendar-title></span><button type=\"button\" class=\"cu-calendar-nav\" data-cu-calendar-next aria-label=\"Next month\">&#8250;</button></div><div class=\"cu-calendar-weekdays\"><span class=\"cu-calendar-weekday\">Su</span><span class=\"cu-calendar-weekday\">Mo</span><span class=\"cu-calendar-weekday\">Tu</span><span class=\"cu-calendar-weekday\">We</span><span class=\"cu-calendar-weekday\">Th</span><span class=\"cu-calendar-weekday\">Fr</span><span class=\"cu-calendar-weekday\">Sa</span></div><div class=\"cu-calendar-grid\" data-cu-calendar-grid></div></div></div></div>"
}
---
**Date Picker** ⚡ Interactive — calendar popup for date selection
Calendar classes: `cu-calendar` (container, popover-styled), `cu-calendar-header` (month/year nav row), `cu-calendar-title` (current month text), `cu-calendar-nav` (prev/next button), `cu-calendar-weekdays` (weekday header grid), `cu-calendar-weekday` (individual weekday), `cu-calendar-grid` (day grid), `cu-calendar-day` (day cell), `cu-calendar-day-today` (today highlight), `cu-calendar-day-selected` (selected day, primary bg), `cu-calendar-day-outside` (prev/next month days, dimmed), `cu-calendar-day-disabled` (non-selectable)
Picker classes: `cu-date-picker` (wrapper), `cu-date-picker-trigger` (input-like button), `cu-date-picker-trigger-icon` (calendar icon), `cu-date-picker-trigger-placeholder` (placeholder text style), `cu-date-picker-content` (dropdown container)
Picker data attributes: `data-cu-date-picker`, `data-cu-date-picker-trigger`, `data-cu-date-picker-value` (formatted date `YYYY/MM/DD`), `data-cu-date-picker-input` (hidden input, ISO `YYYY-MM-DD`), `data-cu-date-picker-content`
Calendar data attributes (required — JS initializes nothing without them): `data-cu-calendar` (on `.cu-calendar`, also inside a Date Picker), `data-cu-calendar-title`, `data-cu-calendar-grid` (leave empty — day buttons are rendered by JS), `data-cu-calendar-prev` / `data-cu-calendar-next`; optional `data-cu-calendar-min` / `data-cu-calendar-max` (`YYYY-MM-DD`)
Keyboard: arrow keys move by day / week (crossing months), Home / End jump to the first / last day of the month, Enter / Space select, Escape closes the picker and returns focus to the trigger.
Value: after each selection the hidden input gets the ISO date and a bubbling `change` event is dispatched on it; a preset `value` opens the calendar on that month. A standalone calendar is the same `.cu-calendar` markup without the picker wrapper.
A11y (APG Date Picker Dialog + grid, set by JS): trigger `aria-haspopup="dialog"` / `aria-expanded` / `aria-controls`; content is a non-modal `role="dialog"` labelled by the month title; opening focuses the selected date (else today, else the first selectable date in range). The day grid is `role="grid"` (labelled by the title) with one `cu-calendar-week` `role="row"` per week and `role="gridcell"` day buttons with a single Tab stop (roving tabindex). Each day is named with the full date via `Intl.DateTimeFormat` — locale from `data-cu-calendar-locale` (on the calendar or any ancestor), else the nearest `lang`, else en-US; the month title uses the same locale (zh-TW: `2026年3月`), while the weekday row is static markup you write in the page language; selected day `aria-selected="true"`, today `aria-current="date"`.
```html
<div class="cu-date-picker" data-cu-date-picker>
  <button type="button" class="cu-date-picker-trigger" data-cu-date-picker-trigger>
    <svg class="cu-date-picker-trigger-icon" aria-hidden="true"><!-- calendar icon --></svg>
    <span data-cu-date-picker-value class="cu-date-picker-trigger-placeholder">Pick a date</span>
  </button>
  <input type="hidden" name="date" data-cu-date-picker-input value="">
  <div class="cu-date-picker-content" data-cu-date-picker-content>
    <div class="cu-calendar" data-cu-calendar>
      <div class="cu-calendar-header">
        <button type="button" class="cu-calendar-nav" data-cu-calendar-prev aria-label="Previous month">‹</button>
        <span class="cu-calendar-title" data-cu-calendar-title></span>
        <button type="button" class="cu-calendar-nav" data-cu-calendar-next aria-label="Next month">›</button>
      </div>
      <div class="cu-calendar-weekdays">
        <span class="cu-calendar-weekday">Su</span>
        <span class="cu-calendar-weekday">Mo</span>
        <span class="cu-calendar-weekday">Tu</span>
        <span class="cu-calendar-weekday">We</span>
        <span class="cu-calendar-weekday">Th</span>
        <span class="cu-calendar-weekday">Fr</span>
        <span class="cu-calendar-weekday">Sa</span>
      </div>
      <div class="cu-calendar-grid" data-cu-calendar-grid></div>
    </div>
  </div>
</div>
<script>
  document.querySelector("[data-cu-date-picker-input]").addEventListener("change", function (e) {
    console.log("selected", e.target.value); // "2026-03-15"
  });
</script>
```
