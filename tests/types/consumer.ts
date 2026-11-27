/**
 * 出貨型別的使用情境（npm run test:types）。這個檔案只做型別檢查，不會執行。
 */
import CubbyUI, { DATA_ATTRS, type CubbyUIEvents, type OverlayInstance, type ToastOptions } from "cubby-ui";
import { defineComponent, get, init, observe, register } from "cubby-ui/esm/core";
import dropdown from "cubby-ui/esm/components/dropdown";
import datePicker, { calendar } from "cubby-ui/esm/components/date-picker";

// 全量 API
CubbyUI.init();
CubbyUI.init(document.body);
CubbyUI.observe();
CubbyUI.unobserve();
CubbyUI.refresh();
CubbyUI.destroy();
const overlay = CubbyUI.get<OverlayInstance>(document.body, "dropdown");
if (overlay) {
  overlay.open();
  const open: boolean = overlay.isOpen();
  void open;
}
const toast: ToastOptions = { title: "Saved", variant: "success", action: { label: "Undo" } };
CubbyUI.toast.show(toast);
const attr: "data-cu-dropdown" = DATA_ATTRS.DROPDOWN;
const sameAttrs: typeof DATA_ATTRS = CubbyUI.DATA_ATTRS;
void attr;
void sameAttrs;

// 事件型別
document.addEventListener("cu:multi-select:change", (e) => {
  const detail = (e as CubbyUIEvents["cu:multi-select:change"]).detail;
  const selected: string[] = detail.selected;
  void selected;
});

// 按需引入與自訂元件
register(dropdown, datePicker, calendar);
register(
  defineComponent({
    name: "greeting",
    selector: "[data-greeting]",
    setup(el, ctx) {
      el.textContent = "Hello";
      ctx.on("keydown", (event) => {
        if (event.key === "Escape") ctx.emit("dismiss", { by: "keyboard" });
      });
      return { greet: () => el.textContent };
    },
  }),
);
init();
observe();
const instance = get(document.body);
void instance;
