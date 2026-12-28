import { type FieldValues, useController } from "react-hook-form";
import { ComboBox } from "@/components/form/combo-box/combo-box";
import type { ComboBoxType } from "./types";
import type { OptionControllerProps } from "@/types/core/form";

type ControlledComboBoxProps<T extends FieldValues> = OptionControllerProps<T> &
  ComboBoxType;

export const ControlComboBox = <T extends FieldValues>({
  description,
  hideErrorMessage,
  hideLabel,
  label,
  options,
  showAsterisk,
  ...controllerProps
}: ControlledComboBoxProps<T>) => {
  const {
    field: { onChange, onBlur, value, name, ref },
    fieldState,
  } = useController(controllerProps);
  return (
    <ComboBox
      description={description}
      hideErrorMessage={hideErrorMessage}
      hideLabel={hideLabel}
      label={label}
      options={options}
      showAsterisk={showAsterisk}
      onChange={onChange}
      onBlur={onBlur}
      value={value}
      name={name}
      ref={ref}
      error={fieldState.error?.message}
    />
  );
};
