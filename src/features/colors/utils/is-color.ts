import type { Colors } from "../types/color";
import { colors } from "./color-objects";

export const isColor = (color: string): color is Colors =>
  Object.hasOwn(colors, color);
