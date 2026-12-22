import { COLOR_NAME, type Colors } from "../types/color";
import { Select } from "@/components/form/select/select";

import {
  type FieldPathByValue,
  type FieldValues,
  type UseControllerProps,
  useController,
} from "react-hook-form";

type Props<T extends FieldValues> = UseControllerProps<
  T,
  FieldPathByValue<T, Colors>
>;

export const ColorSelect = <T extends FieldValues>({
  ...controllerProps
}: Props<T>) => {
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
