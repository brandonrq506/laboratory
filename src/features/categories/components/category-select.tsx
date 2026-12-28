import { useQuery } from "@tanstack/react-query";

import { ControlledSelect } from "@/components/form/select/controlled-select";
import type { FieldValues } from "react-hook-form";
import type { OptionControllerProps } from "@/types/core/form";
import { categoryListQueryOptions } from "../api/queries";
import { transformToOption } from "@/utils/transform-to-option";

export const CategorySelect = <T extends FieldValues>({
  ...controllerProps
}: OptionControllerProps<T>) => {
  const { data } = useQuery(categoryListQueryOptions());
  const options = data?.map((c) => transformToOption(c, "id", "name")) ?? [];

  return (
    <ControlledSelect
      options={options}
      label="Category"
      showAsterisk
      {...controllerProps}
    />
  );
};
