import { CATEGORIES_ENDPOINT } from "@/libs/axios";
import { activityKeys } from "@/features/activities/api/queries";
import { queryOptions } from "@tanstack/react-query";
import { routineKeys } from "@/features/routines/api/queries";
import { taskKeys } from "@/features/tasks/api/queries";

import { getCategories } from "./axios/get-categories";
import { getCategory } from "./axios/get-category";

import { millisecondsInMinute } from "date-fns/constants";

const MINUTES = 20;

export const categoryKeys = {
  all: [{ feature: CATEGORIES_ENDPOINT }] as const,
  lists: () => [{ ...categoryKeys.all[0], entity: "list" }] as const,
  details: () => [{ ...categoryKeys.all[0], entity: "details" }] as const,
  detail: (categoryId: number) =>
    [{ ...categoryKeys.details()[0], categoryId }] as const,
};

export const queriesShowingCategories = [
  { queryKey: categoryKeys.all },
  { queryKey: activityKeys.all },
  { queryKey: routineKeys.all },
  { queryKey: taskKeys.all },
];

export const categoryByIdQueryOptions = (categoryId: number) => {
  return queryOptions({
    queryKey: categoryKeys.detail(categoryId),
    queryFn: getCategory,
  });
};

export const categoryListQueryOptions = () => {
  return queryOptions({
    queryKey: categoryKeys.lists(),
    queryFn: getCategories,
    staleTime: MINUTES * millisecondsInMinute,
  });
};
