import type { Option } from "@/types/core";

export type SelectType<TValue extends number | string = number> = {
  description?: string;
  label: string;
  hideErrorMessage?: boolean;
  hideLabel?: boolean;
  options: Option<TValue>[];
  showAsterisk?: boolean;
};
