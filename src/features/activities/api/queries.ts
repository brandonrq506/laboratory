import { ACTIVITIES_ENDPOINT } from "@/libs/axios";
import { queryOptions } from "@tanstack/react-query";

import { getActivities } from "./axios/get-activities";
import { getActivity } from "./axios/get-activity";

import { millisecondsInMinute } from "date-fns/constants";

const MINUTES = 20;

export const activityKeys = {
  all: [{ feature: ACTIVITIES_ENDPOINT }] as const,
  lists: () => [{ ...activityKeys.all[0], entity: "list" }] as const,
  details: () => [{ ...activityKeys.all[0], entity: "details" }] as const,
  detail: (activityId: number) =>
    [{ ...activityKeys.details()[0], activityId }] as const,
};

export const activityByIdQueryOptions = (activityId: number) => {
  return queryOptions({
    queryKey: activityKeys.detail(activityId),
    queryFn: getActivity,
  });
};

export const activityListQueryOptions = () => {
  return queryOptions({
    queryKey: activityKeys.lists(),
    queryFn: getActivities,
    staleTime: MINUTES * millisecondsInMinute,
  });
};
