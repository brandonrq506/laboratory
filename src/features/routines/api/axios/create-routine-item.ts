import { ROUTINES_ENDPOINT, apiV1 } from "@/libs/axios";
import type { CreateRoutineItemPayload } from "../../types/routine";

export const createRoutineItem = async (payload: CreateRoutineItemPayload) => {
  const URL = `${ROUTINES_ENDPOINT}/${payload.routineId}/items`;

  await apiV1.post(URL, {
    activity_id: payload.activityId,
    expected_seconds: payload.expectedSeconds,
    insert_mode: payload.insertMode,
    nested_routine_id: payload.nestedRoutineId,
  });
};
