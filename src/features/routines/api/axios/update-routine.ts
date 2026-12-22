import type {
  RoutineEditableColumns,
  RoutineWithItems,
} from "../../types/routine";

import { ROUTINES_ENDPOINT, apiV1 } from "@/libs/axios";

type Props = {
  routine: Partial<RoutineEditableColumns>;
  routineId: number;
};

export const updateRoutine = async ({ routineId, routine }: Props) => {
  const URL = `${ROUTINES_ENDPOINT}/${routineId}`;

  const response = await apiV1.patch<RoutineWithItems>(URL, routine);
  return response.data;
};
