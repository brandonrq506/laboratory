import { getRouteApi } from "@tanstack/react-router";

import { calculateFutureTaskStartTimes } from "../utils/calculate-future-task-start-times";
import { useFutureTasksQueryOptions } from "./use-future-tasks-query-options";
import { useScheduledListData } from "./use-scheduled-list-data";

const routeApi = getRouteApi("/__protected/scheduled");

export const useFutureScheduledListData = (startTime: string) => {
  const { date } = routeApi.useSearch();
  const list = useScheduledListData(useFutureTasksQueryOptions());

  return {
    ...list,
    displayTasks: calculateFutureTaskStartTimes(list.rawItems, date, startTime),
  };
};
