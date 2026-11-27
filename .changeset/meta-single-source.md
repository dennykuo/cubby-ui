---
"cubby-ui": minor
---

**`DATA_ATTRS` 成為執行期匯出**：`cubby-ui.d.ts` 原本只宣告了型別，`import { DATA_ATTRS } from "cubby-ui"` 在執行期取得 `undefined`；現在 `cubby-ui` / `cubby-ui/esm` 具名匯出與 `CubbyUI.DATA_ATTRS` 都是實際的物件。`components.json` 的 `version` 改為跟隨套件版本（原本停在 0.1.0）。`components.json`、`llms.txt`、`DATA_ATTRS` 與 README 元件分類表改由單一來源產生（`src/components/meta/`、`src/scripts/data-attrs.json`、`src/data/component-nav.ts`），`llms.txt` 補上新的 JavaScript API（`observe` / `get` / `register` / ESM 按需引入）、事件命名規則與瀏覽器支援基準
