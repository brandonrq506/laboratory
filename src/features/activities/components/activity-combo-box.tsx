import { useQuery } from "@tanstack/react-query";

import type { ComboBoxType } from "@/components/form/combo-box/types";
import { ControlComboBox } from "@/components/form/combo-box/control-combo-box";
import type { FieldValues } from "react-hook-form";
import type { OptionControllerProps } from "@/types/core/form";
import { activityListQueryOptions } from "../api/queries";
import { transformToOption } from "@/utils/transform-to-option";

type ActivityComboBoxProps = Omit<ComboBoxType, "options" | "label">;

export const ActivityComboBox = <T extends FieldValues>({
  description,
  hideLabel,
  showAsterisk,
  ...controllerProps
}: OptionControllerProps<T> & ActivityComboBoxProps) => {
  const { data } = useQuery(activityListQueryOptions());

  const options = data?.map((c) => transformToOption(c, "id", "name")) ?? [];

  return (
    <ControlComboBox
      description={description}
      hideLabel={hideLabel}
      label="Activities"
      options={options}
      showAsterisk={showAsterisk}
      {...controllerProps}
    />
  );
};
