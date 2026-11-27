/**
 * 規格系統的建置入口（scripts/spec/*.mjs 以 esbuild 打包後載入）。
 */
export { specs } from "../components/spec/index";
export { emitAstro, GENERATED_HEADER } from "./emit-astro";
export { emitBlade, bladePath } from "./emit-blade";
export { samplesFor, USER_ATTRS } from "./samples";
