import { COLOR_NAME } from "../types/colors";
import { Select } from "@/components/form/Select/Select";

import { type FieldValues, useController } from "react-hook-form";
import type { ColorSelectProps } from "../types/color-select";

export const ColorSelect = <T extends FieldValues>({
  ...controllerProps
}: ColorSelectProps<T>) => {
  const {
    field: { onChange, onBlur, value, name, ref, disabled },
    fieldState,
  } = useController(controllerProps);
  const options = Object.values(COLOR_NAME).map((color) => ({
    value: color,
    label: color,
  }));

  return (
    <Select
      label="Color"
      options={options}
      value={options.find((option) => option.value === value)}
      onChange={(option) => onChange(option.value)}
      onBlur={onBlur}
      name={name}
      ref={ref}
      disabled={disabled}
      error={fieldState.error?.message}
    />
  );
};
