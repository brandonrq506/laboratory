import { COLOR_NAME } from "../types/colors";
import type { Color } from "../types/color";
import { colors } from "./colorObjects";
import { isColor } from "./isColor";

export const getColorByName = (name: string): Color =>
  colors[isColor(name) ? name : COLOR_NAME.WHITE];
