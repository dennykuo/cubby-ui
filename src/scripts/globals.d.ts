/**
 * 互動元件 JS（src/scripts/）型別檢查專用的 global augmentation。
 *
 * 宣告各模組掛在 DOM 元素上的自訂 expando 屬性（`_cu*`），供 `tsconfig.scripts.json`
 * 的 checkJs 使用。僅用於開發期型別檢查，不會被打包或複製到 dist/；
 * 對外公開的型別定義是 `cubby-ui.d.ts`，兩者互不影響。
 */
export {};

declare global {
  interface Element {
    /** 元素上的元件實例（`core/component.js`，以元件名稱為 key）：避免重複初始化，destroy() 後再 init() 時用來還原 */
    _cuInstances?: Record<string, import("./core/component.js").InstanceRecord>;
    /** Dialog / Drawer / Alert Dialog：開啟它的觸發元素，關閉時把焦點還給它 */
    _cuTrigger?: Element | null;
    /** Calendar：目前選取的日期（Date Picker 開啟時由輸入值同步） */
    _cuSelectedDate?: Date | null;
    /** Calendar：切到並聚焦初始日期（選取日 → 今天 → 範圍內第一個可選日期；Date Picker 開啟時呼叫） */
    _cuFocusInitialDate?: () => void;
    /** Calendar：日期按鈕代表的日期（鍵盤導航以日期而非按鈕索引計算） */
    _cuDate?: Date;
    /** Toast：正在執行關閉動畫，避免重複關閉 */
    _cuDismissing?: boolean;
    /** Copy Button / Code Block：狀態期間暫存 label 原本的文字，還原時寫回 */
    _cuCopyLabel?: string | null;
    /** Copy Button / Code Block：狀態還原計時器 */
    _cuCopyTimer?: number;
  }

  interface Window {
    /** 舊版 IE 的非標準剪貼簿 API；Pin Input 的 paste 事件在 `e.clipboardData` 不存在時退回使用 */
    clipboardData?: DataTransfer;
  }
}
