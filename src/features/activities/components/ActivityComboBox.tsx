import { useQuery } from "@tanstack/react-query";

import type {
  FieldPathByValue,
  FieldValues,
  UseControllerProps,
} from "react-hook-form";
import type { ComboBoxType } from "@/components/form/ComboBox/types";
import { ControlComboBox } from "@/components/form";
import type { Option } from "@/types/core";
import { activityListQueryOptions } from "../api/queries";
import { transformToOption } from "@/utils";

type ActivityComboBoxProps = Omit<ComboBoxType, "options" | "label">;

export const ActivityComboBox = <T extends FieldValues>({
  description,
  hideLabel,
  showAsterisk,
  ...controllerProps
}: UseControllerProps<T, FieldPathByValue<T, Option | null>> &
  ActivityComboBoxProps) => {
  const { data } = useQuery(activityListQueryOptions());

  const options =
    data?.map((c) => transformToOption(c, "id", "display_name")) ?? [];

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
