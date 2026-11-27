/**
 * 按需引入的核心入口（dist/esm/core.js）：不含任何元件，也不會自動初始化。
 *
 * ```js
 * import { register, init } from "cubby-ui/esm/core";
 * import dropdown from "cubby-ui/esm/components/dropdown";
 * register(dropdown);
 * init();
 * ```
 */
export { defineComponent, destroy, emit, get, init, observe, refresh, register, unobserve } from "./component.js";
