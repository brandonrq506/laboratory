import type { ObjectValues } from "@/types/core/object-values";

export const COLOR_NAME = {
  WHITE: "white",
  ROSE: "rose",
  AMBER: "amber",
  EMERALD: "emerald",
  TEAL: "teal",
  CYAN: "cyan",
  SKY: "sky",
  BLUE: "blue",
  INDIGO: "indigo",
  VIOLET: "violet",
  PURPLE: "purple",
  FUCHSIA: "fuchsia",
  PINK: "pink",
} as const;

export type Colors = ObjectValues<typeof COLOR_NAME>;

export type Color = {
  name: Colors;
  bgClass: string;
  textClass: string;
  borderClass: string;
  fillClass: string;
};
