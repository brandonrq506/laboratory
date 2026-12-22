import {
  type FieldPathByValue,
  type FieldValues,
  type UseControllerProps,
  useController,
} from "react-hook-form";
import type { Option } from "@/types/core";
import { Select } from "./Select";
import type { SelectType } from "./types";

type ControlledSelectType<T extends FieldValues> = UseControllerProps<
  T,
  FieldPathByValue<T, Option | null>
> &
  SelectType;

export const ControlledSelect = <T extends FieldValues>({
  description,
  hideErrorMessage = false,
  hideLabel = false,
  label,
  options,
  showAsterisk,
  ...controllerProps
}: ControlledSelectType<T>) => {
  const {
    field: { onChange, onBlur, value, name, ref },
    fieldState,
  } = useController(controllerProps);

  return (
    <Select
      description={description}
      hideErrorMessage={hideErrorMessage}
      hideLabel={hideLabel}
      label={label}
      options={options}
      showAsterisk={showAsterisk}
      error={fieldState.error?.message}
      onChange={onChange}
      onBlur={onBlur}
      value={value}
      name={name}
      ref={ref}
    />
  );
};
