import { HttpResponse, http } from "msw";
import { SCHEDULED_LIST_DATE, scheduledTasks } from "@/test/store/tasks";
import {
  createQueryWrapper,
  createTestQueryClient,
} from "@/test/utils/query-client";
import { apiRoutes } from "@/test/handlers/api-routes";
import { futureTasksQueryOptions } from "../../queries";
import { renderHook } from "@/test/test-utils";
import { server } from "@/test/server";
import { useDeleteTask } from "../use-delete-task";

describe("useDeleteTask", () => {
  it.each([
    ["succeeds", 204],
    ["is rejected", 500],
  ])(
    "keeps the error of a list that failed to load when the delete %s",
    async (_label, status) => {
      server.use(
        http.get(apiRoutes.tasks, () =>
          HttpResponse.json({ errors: [] }, { status: 500 }),
        ),
        http.delete(apiRoutes.task, () => new HttpResponse(null, { status })),
      );
      const queryClient = createTestQueryClient();
      const failedList = futureTasksQueryOptions(SCHEDULED_LIST_DATE);
      await queryClient.query(failedList).catch(() => undefined);

      const { result } = renderHook(() => useDeleteTask(), {
        wrapper: createQueryWrapper(queryClient),
      });
      await result.current
        .mutateAsync(scheduledTasks[0].id)
        .catch(() => undefined);

      expect(queryClient.getQueryState(failedList.queryKey)).toMatchObject({
        status: "error",
        data: undefined,
      });
    },
  );
});
