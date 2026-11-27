import { defineComponent, get, init } from "./component.js";
import { genId } from "./utils.js";

/**
 * 開啟時把焦點移進對話框（WCAG 2.4.3）：第一個可互動元素，作者以 [autofocus] 指定時尊重作者的選擇。
 * @param {HTMLDialogElement} dialog
 */
function focusInitial(dialog) {
  if (dialog.querySelector("[autofocus]")) return;
  const focusable = /** @type {HTMLElement} */ (
    dialog.querySelector(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )
  );
  if (focusable)
    requestAnimationFrame(function () {
      focusable.focus();
    });
}

/**
 * Dialog / Drawer / Alert Dialog 共用的 `<dialog>` 元件定義。
 * trigger 以 document 級 delegated click 處理：之後動態加入的 trigger 不需重新 init()，
 * 對話框本身尚未初始化（動態加入）時會在開啟前初始化。
 * @param {{ name: string, triggerAttr: string, dialogAttr: string, closeAttrs: string[], closeOnBackdrop: boolean,
 *   titleClass?: string, descClass?: string, role?: string }} config
 */
export function defineOverlay(config) {
  /**
   * @param {HTMLDialogElement} dialog
   * @param {Element} [trigger]
   */
  function openDialog(dialog, trigger) {
    if (!dialog || !dialog.showModal || dialog.open) return;
    dialog._cuTrigger = trigger || /** @type {Element} */ (document.activeElement);
    dialog.showModal();
    focusInitial(dialog);
  }

  return defineComponent({
    name: config.name,
    selector: "[" + config.dialogAttr + "]",
    events: ["open", "close"],
    listeners: {
      click(e) {
        const trigger = e.target && e.target.closest ? e.target.closest("[" + config.triggerAttr + "]") : null;
        if (!trigger) return;
        const dialog = /** @type {HTMLDialogElement} */ (
          document.getElementById(trigger.getAttribute(config.triggerAttr))
        );
        if (!dialog) return;
        if (dialog.hasAttribute(config.dialogAttr) && !get(dialog, config.name)) init(dialog);
        const instance = get(dialog, config.name);
        // 沒有 data 屬性的 <dialog> 仍可開啟（只是沒有關閉按鈕、ARIA 連結與焦點歸還）
        if (instance && instance.open) instance.open(trigger);
        else openDialog(dialog, trigger);
      },
    },
    setup(/** @type {HTMLDialogElement} */ dialog, ctx) {
      // ARIA: override role (e.g. alertdialog)
      if (config.role) dialog.setAttribute("role", config.role);
      // ARIA: link dialog to its title / description elements
      if (config.titleClass) {
        const title = dialog.querySelector("." + config.titleClass);
        if (title) {
          if (!title.id) title.id = genId(config.titleClass);
          dialog.setAttribute("aria-labelledby", title.id);
        }
      }
      if (config.descClass) {
        const desc = dialog.querySelector("." + config.descClass);
        if (desc) {
          if (!desc.id) desc.id = genId(config.descClass);
          dialog.setAttribute("aria-describedby", desc.id);
        }
      }

      config.closeAttrs.forEach(function (attr) {
        dialog.querySelectorAll("[" + attr + "]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            dialog.close();
          });
        });
      });
      if (config.closeOnBackdrop) {
        dialog.addEventListener("click", function (e) {
          // Clicks on the dialog's own padding also target <dialog>, so only
          // treat it as a backdrop click when the pointer lands outside the
          // dialog box. Keyboard / synthetic clicks (detail 0) report 0,0 coords.
          if (e.target !== dialog || e.detail === 0) return;
          const rect = dialog.getBoundingClientRect();
          if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
            dialog.close();
          }
        });
      }

      // Restore focus to trigger element on close
      dialog.addEventListener("close", function () {
        const trigger = /** @type {HTMLElement} */ (dialog._cuTrigger);
        if (trigger && typeof trigger.focus === "function") trigger.focus();
        dialog._cuTrigger = null;
        ctx.emit("close");
      });

      return {
        /** @param {Element} [trigger] 關閉後焦點歸還的元素（預設為開啟時的焦點） */
        open: function (trigger) {
          if (dialog.open) return;
          openDialog(dialog, trigger);
          ctx.emit("open");
        },
        close: () => dialog.open && dialog.close(),
        isOpen: () => dialog.open,
      };
    },
  });
}
