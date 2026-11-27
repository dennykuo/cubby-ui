/**
 * Cubby UI — Interactive component scripts（全量入口）
 * ESM；由 scripts/build-js.mjs 以 esbuild 打包成 UMD（dist/core/cubby-ui.js）與 ESM（dist/esm/index.js）。
 *
 * 載入即登記全部元件並在 DOMContentLoaded 自動初始化；<script> 或 <html> 帶 `data-cu-observe` 時
 * 另以 observe() 監看 DOM 變動自動初始化（Livewire、HTMX、Turbo 等）。按需引入見 core/public.js。
 */
import { defineComponent, destroy, get, init, observe, refresh, register, unobserve } from "./core/component.js";
import { components } from "./components/index.js";
import { toastAPI } from "./components/toast.js";
import { DATA_ATTRS } from "./data-attrs.js";

register(...components);

// 自動初始化（document.currentScript 只在同步執行的 <script> 中有值，需在模組求值時讀取）
if (typeof document !== "undefined") {
  const script = document.currentScript;
  const wantsObserve =
    (script && script.hasAttribute("data-cu-observe")) || document.documentElement.hasAttribute("data-cu-observe");
  const start = function () {
    init();
    if (wantsObserve) observe();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
}

const CubbyUI = {
  init: init,
  destroy: destroy,
  refresh: refresh,
  observe: observe,
  unobserve: unobserve,
  get: get,
  register: register,
  defineComponent: defineComponent,
  toast: toastAPI,
  DATA_ATTRS: DATA_ATTRS,
};

export { DATA_ATTRS };
export default CubbyUI;
