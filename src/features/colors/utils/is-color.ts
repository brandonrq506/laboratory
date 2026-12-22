import type { Colors } from "../types/colors";
import { colors } from "./color-objects";

export const isColor = (color: string): color is Colors =>
  Object.hasOwn(colors, color);
