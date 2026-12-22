import type { Option } from "@/types/core";

export type SelectType = {
  description?: string;
  label: string;
  hideErrorMessage?: boolean;
  hideLabel?: boolean;
  options: Option[];
  showAsterisk?: boolean;
};

export type StringSelectType<TValue extends string> = {
  description?: string;
  label: string;
  hideErrorMessage?: boolean;
  hideLabel?: boolean;
  options: Option<TValue>[];
  showAsterisk?: boolean;
};
