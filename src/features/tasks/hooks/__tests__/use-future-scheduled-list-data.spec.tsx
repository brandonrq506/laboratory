import { HttpResponse, http } from "msw";
import { act, renderHook, waitFor } from "@/test/test-utils";

import { SCHEDULED_LIST_DATE, scheduledTasks } from "@/test/store/tasks";
import {
  createQueryWrapper,
  createTestQueryClient,
} from "@/test/utils/query-client";
import { apiRoutes } from "@/test/handlers/api-routes";
import { createDeferred } from "@/test/utils/create-deferred";
import { futureTasksQueryOptions } from "../../api/queries";
import { server } from "@/test/server";
import { useFutureScheduledListData } from "../use-future-scheduled-list-data";
import { useScheduledListController } from "../use-scheduled-list-controller";

import type * as TanStackReactRouter from "@tanstack/react-router";

vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof TanStackReactRouter>()),
  getRouteApi: () => ({ useSearch: () => ({ date: SCHEDULED_LIST_DATE }) }),
}));

describe("future timeline and optimistic moves", () => {
  it("recalculates after a move, keeps estimates out of the cache and rolls back a failure", async () => {
    const response = createDeferred<void>();
    server.use(
      http.patch(apiRoutes.taskMove, async () => {
        await response.promise;
        return HttpResponse.json({ error: "Failed" }, { status: 422 });
      }),
    );
    const client = createTestQueryClient();
    const { queryKey } = futureTasksQueryOptions(SCHEDULED_LIST_DATE);
    const { result } = renderHook(
      () => {
        const source = useFutureScheduledListData("08:00");
        return { source, list: useScheduledListController(source) };
      },
      { wrapper: createQueryWrapper(client) },
    );
    await waitFor(() => expect(result.current.source.isPending).toBe(false));
    const originalStart =
      result.current.source.displayTasks[0].expected_start_time;
    const [first, second, third] = scheduledTasks;

    act(() => {
      result.current.list.handleDragEnd({
        itemId: second.id,
        prevItemId: null,
        nextItemId: first.id,
        items: [],
      });
    });

    await waitFor(() => {
      expect(client.getQueryData(queryKey)?.[0].id).toBe(second.id);
    });
    expect(result.current.source.displayTasks[0].id).toBe(second.id);
    expect(result.current.source.displayTasks[0].expected_start_time).toEqual(
      originalStart,
    );
    client.getQueryData(queryKey)?.forEach((task) => {
      expect(task).not.toHaveProperty("expected_start_time");
    });
    expect(client.getQueryData(queryKey)?.slice(0, 3)).toEqual([
      second,
      first,
      third,
    ]);

    response.resolve();
    await waitFor(() => expect(client.isMutating()).toBe(0));
    expect(result.current.source.displayTasks[0].id).toBe(first.id);
    expect(result.current.source.displayTasks[0].expected_start_time).toEqual(
      originalStart,
    );
  });
});
