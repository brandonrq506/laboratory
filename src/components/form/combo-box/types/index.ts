import type { Option } from "@/types/core/option";

export type ComboBoxType = {
  options: Option[];
  label: string;
  description?: string;
  hideErrorMessage?: boolean;
  hideLabel?: boolean;
  showAsterisk?: boolean;
};
