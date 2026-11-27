---
"cubby-ui": minor
---

**棄用** **事件命名統一**為 `cu:<元件>:<動詞>`，元件名稱與 `data-cu-<元件>` 一致：`cu:multiselect:change` / `cu:multiselect:search` 改為 `cu:multi-select:change` / `cu:multi-select:search`，`cu:sortable:change` 改為 `cu:sortable-list:change`。舊名稱在 1.0 之前仍會同時派發（`cubby-ui.d.ts` 標為 `@deprecated`），請改監聽新名稱。新增事件：Dropdown、Popover、Menubar、Combobox、Multi Select、Date Picker、Context Menu、Command Palette、Dialog、Drawer、Alert Dialog、Mobile Nav、Speed Dial 的 `cu:<元件>:open` / `cu:<元件>:close`，`cu:tabs:change`（`{ value }`），`cu:date-picker:change`（`{ value, date }`）。所有 `cu:*` 事件改為可冒泡、可取消（`cu:tabs:close` 原本不冒泡）
