---
{
  "name": "Skeleton",
  "category": "feedback",
  "interactive": false,
  "cssClasses": {
    "base": "cu-skeleton",
    "variants": [
      "cu-skeleton-shimmer"
    ],
    "shapes": [
      "cu-skeleton-circle",
      "cu-skeleton-text"
    ]
  },
  "notes": "cu-skeleton = pulse animation. cu-skeleton-shimmer = sweep animation. Set dimensions via inline style or Tailwind.",
  "example": "<div class=\"cu-skeleton\" style=\"width: 200px; height: 16px\"></div>"
}
---
**Skeleton**
Variants: `cu-skeleton` (pulse), `cu-skeleton-shimmer` (sweep animation)
Shapes: `cu-skeleton-circle`, `cu-skeleton-text`
```html
<div class="cu-skeleton" style="width: 200px; height: 20px"></div>
<div class="cu-skeleton cu-skeleton-circle" style="width: 40px; height: 40px"></div>
```
