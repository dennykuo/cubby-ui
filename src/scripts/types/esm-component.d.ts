/**
 * Types for `cubby-ui/esm/components/<name>` (dist/esm/components/*.js): each module's default export is a
 * component definition to pass to `register()`. `date-picker` also exports `calendar` (standalone Calendar),
 * `tabs` also exports `tabsScroll` (scrollable tab list), `toast` also exports `toastAPI`.
 * Copied to dist/esm/component.d.ts by `npm run build`.
 */
import type { ComponentDefinition, ToastAPI } from "../core/cubby-ui";

declare const definition: ComponentDefinition<any>;
export default definition;
export declare const calendar: ComponentDefinition<any>;
export declare const tabsScroll: ComponentDefinition<any>;
export declare const toastAPI: ToastAPI;
