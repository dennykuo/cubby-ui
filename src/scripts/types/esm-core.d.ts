/**
 * Types for `cubby-ui/esm/core` (dist/esm/core.js): the component core without any component and without auto-init.
 * Copied to dist/esm/core.d.ts by `npm run build`.
 */
import type { ComponentDefinition, ComponentInstance } from "../core/cubby-ui";

export type { ComponentContext, ComponentDefinition, ComponentInstance, OverlayInstance } from "../core/cubby-ui";

export declare function defineComponent<T extends ComponentDefinition<any>>(def: T): T;
export declare function register(...defs: ComponentDefinition<any>[]): void;
export declare function init(root?: ParentNode): void;
export declare function destroy(): void;
export declare function refresh(): void;
export declare function observe(root?: Node): void;
export declare function unobserve(): void;
export declare function get<T extends ComponentInstance = ComponentInstance>(el: Element, name?: string): T | null;
/** Dispatch a bubbling, cancelable `cu:<name>:<type>` event (plus an optional legacy event name). */
export declare function emit(el: Element, name: string, type: string, detail?: unknown, legacy?: string): boolean;
