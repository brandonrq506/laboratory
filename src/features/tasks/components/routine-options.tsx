import { useSuspenseQuery } from "@tanstack/react-query";

import { RoutineOption } from "./routine-option";
import type { TaskPlacement } from "../types/task";
import { filterOptions } from "@/components/form/combo-box/utils/filter-options";
import { routineVisibleListQueryOptions } from "@/features/routines/api/queries";
import { transformToOption } from "@/utils/transform-to-option";

interface Props {
  placement: TaskPlacement;
  query: string;
}

export const RoutineOptions = ({ placement, query }: Props) => {
  const { data: routines } = useSuspenseQuery(routineVisibleListQueryOptions());

  const options = routines
    .filter(({ routine_items }) => routine_items.length > 0)
    .map((routine) => ({
      ...routine,
      ...transformToOption(routine, "id", "name"),
    }));

  return filterOptions(query, options).map((routine) => (
    <RoutineOption key={routine.id} placement={placement} routine={routine} />
  ));
};
