import type { RoutineWithItems } from "../../types/routine";

import { ROUTINES_ENDPOINT, apiV1 } from "@/libs/axios";
import type { RoutineForm } from "../../types/routine-form";

export const createRoutine = async (routine: RoutineForm) => {
  const response = await apiV1.post<RoutineWithItems>(
    ROUTINES_ENDPOINT,
    routine,
  );
  return response.data;
};
