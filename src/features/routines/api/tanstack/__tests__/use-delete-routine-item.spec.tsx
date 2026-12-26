import { HttpResponse, http } from "msw";
import { renderHook, waitFor } from "@/test/test-utils";

import {
  createQueryWrapper,
  createTestQueryClient,
} from "@/test/utils/query-client";
import { apiRoutes } from "@/test/handlers/api-routes";
import { routineByIdQueryOptions } from "../../queries";
import { routines } from "@/test/store/routines";
import { server } from "@/test/server";
import { useDeleteRoutineItem } from "../use-delete-routine-item";

const [routine] = routines;
const [deletedItem, ...remainingItems] = routine.routine_items;

const { queryKey } = routineByIdQueryOptions(routine.id);
const payload = { itemId: deletedItem.id, routineId: routine.id };

const renderDeleteRoutineItem = () => {
  const queryClient = createTestQueryClient();
  queryClient.setQueryData(queryKey, routine);

  const { result } = renderHook(() => useDeleteRoutineItem(), {
    wrapper: createQueryWrapper(queryClient),
  });

  return { queryClient, result };
};

describe("useDeleteRoutineItem", () => {
  it("removes the item from the routine and marks it as outdated", async () => {
    const { queryClient, result } = renderDeleteRoutineItem();

    result.current.mutate(payload);

    await waitFor(() =>
      expect(queryClient.getQueryData(queryKey)).toEqual({
        ...routine,
        routine_items: remainingItems,
      }),
    );
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(queryClient.getQueryState(queryKey)?.isInvalidated).toBe(true);
  });

  it("restores the item on 422", async () => {
    server.use(
      http.delete(apiRoutes.routineItem, () =>
        HttpResponse.json({ errors: [] }, { status: 422 }),
      ),
    );
    const { queryClient, result } = renderDeleteRoutineItem();

    await result.current.mutateAsync(payload).catch(() => undefined);

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(queryClient.getQueryData(queryKey)).toEqual(routine);
  });
});
