import { useSuspenseQuery } from "@tanstack/react-query";

import type { InsertMode } from "@/features/tasks/types/task";
import { RoutineItemOption } from "./routine-item-option";
import { filterOptions } from "@/components/form/combo-box/utils/filter-options";
import { routineNestableCandidateListQueryOptions } from "../api/queries";
import { transformToOption } from "@/utils/transform-to-option";

interface Props {
  insertMode: InsertMode;
  query: string;
  routineId: number;
}

export const NestableRoutineOptions = ({
  insertMode,
  query,
  routineId,
}: Props) => {
  const { data: candidates } = useSuspenseQuery(
    routineNestableCandidateListQueryOptions(routineId),
  );

  const options = candidates.map((candidate) =>
    transformToOption(candidate, "id", "name"),
  );

  return filterOptions(query, options).map(({ label, value }) => (
    <RoutineItemOption
      key={value}
      name={label}
      payload={{ insertMode, nestedRoutineId: value, routineId }}
    />
  ));
};
