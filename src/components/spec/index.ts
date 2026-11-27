/**
 * 全部元件規格。新增元件時在對應分類的 *.spec.tsx 定義並在這裡加入。
 */
import type { ComponentSpec } from "@/spec/ir";
import * as advanced from "./advanced.spec";
import * as basic from "./basic.spec";
import * as display from "./display.spec";
import * as forms from "./forms.spec";
import * as navigation from "./navigation.spec";
import * as simple from "./simple";

export const specs: ComponentSpec[] = [
  ...Object.values(simple),
  ...Object.values(basic),
  ...Object.values(advanced),
  ...Object.values(forms),
  ...Object.values(navigation),
  ...Object.values(display),
] as ComponentSpec[];
