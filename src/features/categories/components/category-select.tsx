import { useQuery } from "@tanstack/react-query";

import { ControlledSelect } from "@/components/form";
import type { FieldValues } from "react-hook-form";
import type { OptionControllerProps } from "@/types/core";
import { categoryListQueryOptions } from "../api/queries";
import { transformToOption } from "@/utils";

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
