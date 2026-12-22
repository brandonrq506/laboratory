import type { QueryFunctionContext } from "@tanstack/react-query";
import type { TaskAPI } from "../../types/task";
import type { TaskStatus } from "../../types/task-status";
import { apiV1 } from "@/libs/axios";
import type { taskKeys } from "../queries";

export async function getTasks<S extends TaskStatus>({
  signal,
  queryKey,
}: QueryFunctionContext<ReturnType<typeof taskKeys.list<S>>>) {
  const [{ feature, filter, sort }] = queryKey;
  const response = await apiV1.get<Extract<TaskAPI, { status: S }>[]>(feature, {
    signal,
    params: {
      filter,
      sort,
    },
  });
  return response.data;
}
