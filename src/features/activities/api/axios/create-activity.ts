import { ACTIVITIES_ENDPOINT, apiV1 } from "@/libs/axios";
import type {
  ActivityPostPayload,
  ActivityWithCategory,
} from "../../types/activity";

export const createActivity = async (activity: ActivityPostPayload) => {
  const response = await apiV1.post<ActivityWithCategory>(
    ACTIVITIES_ENDPOINT,
    activity,
  );
  return response.data;
};
