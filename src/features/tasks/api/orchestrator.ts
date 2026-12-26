import { type InProgressTaskAPI, TASK_STATUS } from "../types/task";
import { addStart, removeById } from "@/utils/array";
import {
  inProgressTasksQueryOptions,
  taskByIdQueryOptions,
  timerScheduledTasksQueryOptions,
  todayCompletedTasksQueryOptions,
} from "./queries";
import type { QueryClient } from "@tanstack/react-query";
import { transitionInProgressTaskToCompleted } from "../utils/transition-in-progress-task-to-completed";

interface StartParams {
  qc: QueryClient;
  task: InProgressTaskAPI;
}

export const promoteScheduledToInProgress = ({ qc, task }: StartParams) => {
  const inProgressKey = inProgressTasksQueryOptions().queryKey;
  const scheduledKey = timerScheduledTasksQueryOptions().queryKey;
  const detailKey = taskByIdQueryOptions(task.id).queryKey;

  // Add new in_progress task to in_progress cache
  qc.setQueryData(inProgressKey, [task]);

  // Remove now in_progress task from scheduled tasks cache
  qc.setQueryData(scheduledKey, (prev) => removeById(prev, task.id));

  // Update details cache in case user click on this task
  qc.setQueryData(detailKey, task);
};

const getInProgressTask = (qc: QueryClient) =>
  qc.getQueryData(inProgressTasksQueryOptions().queryKey)?.[0];

interface CompleteParams {
  qc: QueryClient;
  taskId: number | undefined;
  timestamp: string;
}

export const completeInProgressTask = ({
  qc,
  taskId,
  timestamp,
}: CompleteParams) => {
  const inProgressTask = getInProgressTask(qc);

  if (!inProgressTask || inProgressTask.id !== taskId) return;

  const completedKey = todayCompletedTasksQueryOptions().queryKey;
  const inProgressKey = inProgressTasksQueryOptions().queryKey;
  const completedTask = transitionInProgressTaskToCompleted({
    task: inProgressTask,
    endTime: timestamp,
  });
  const detailKey = taskByIdQueryOptions(completedTask.id).queryKey;

  // Add new completed task to the start of completed-tasks cache
  qc.setQueryData(completedKey, (tasks) => addStart(tasks, completedTask));

  // Set in_progress to empty array
  qc.setQueryData(inProgressKey, []);

  // Update details cache in case user click on this task
  qc.setQueryData(detailKey, completedTask);
};

interface ActivateParams {
  qc: QueryClient;
  taskIdToActivate: number;
  timestamp: string;
}

export const activateScheduledTask = ({
  qc,
  taskIdToActivate,
  timestamp,
}: ActivateParams) => {
  const scheduledKey = timerScheduledTasksQueryOptions().queryKey;

  // Move current in_progress to the start of completed
  completeInProgressTask({ qc, taskId: getInProgressTask(qc)?.id, timestamp });

  const scheduledCache = qc.getQueryData(scheduledKey);
  const taskToActivate = scheduledCache?.find((t) => t.id === taskIdToActivate);

  if (taskToActivate) {
    const promoted: InProgressTaskAPI = {
      ...taskToActivate,
      status: TASK_STATUS.IN_PROGRESS,
      start_time: timestamp,
      end_time: null,
      position: null,
    };

    // Add activated task to in_progress and remove from scheduled
    promoteScheduledToInProgress({ qc, task: promoted });
  }
};
