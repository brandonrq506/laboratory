import type { InsertMode, ScheduledTaskAPI } from "../../types/task";
import { TASKS_ENDPOINT, apiV1 } from "@/libs/axios";

import type { ActivityWithCategory } from "@/features/activities/types/activity";

type CreateScheduledTaskInput = {
  activity: ActivityWithCategory;
  expectedSeconds?: number;
  insertMode: InsertMode;
  scheduledAt?: string;
};

export const createScheduledTask = async ({
  activity,
  expectedSeconds,
  insertMode,
  scheduledAt,
}: CreateScheduledTaskInput) => {
  const response = await apiV1.post<ScheduledTaskAPI>(TASKS_ENDPOINT, {
    activity_id: activity.id,
    expected_seconds: expectedSeconds,
    insert_mode: insertMode,
    scheduled_at: scheduledAt,
  });
  return response.data;
};
