import { QueryClient } from "@tanstack/react-query";

import {
  routineByIdQueryOptions,
  routineListQueryOptions,
  routineNestableCandidateListQueryOptions,
} from "../../api/queries";
import { refreshRoutine } from "../refresh-routine";
import { routines } from "@/test/store/routines";

const [routine] = routines;

describe("refreshRoutine", () => {
  it("reloads the routine list while no screen shows it", async () => {
    const queryClient = new QueryClient();
    const loadList = vi.fn().mockResolvedValue(routines);
    await queryClient.query({
      ...routineListQueryOptions(),
      queryFn: loadList,
      staleTime: "static",
    });

    await refreshRoutine(queryClient, routine.id);

    expect(loadList).toHaveBeenCalledTimes(2);
  });

  it("does not reload what another routine could contain", async () => {
    const queryClient = new QueryClient();
    const loadCandidates = vi.fn().mockResolvedValue([]);
    await queryClient.query({
      ...routineNestableCandidateListQueryOptions(99),
      queryFn: loadCandidates,
    });

    await refreshRoutine(queryClient, routine.id);

    expect(loadCandidates).toHaveBeenCalledTimes(1);
  });

  it("marks only that routine as outdated", async () => {
    const queryClient = new QueryClient();
    const { queryKey } = routineByIdQueryOptions(routine.id);
    const { queryKey: otherKey } = routineByIdQueryOptions(99);
    queryClient.setQueryData(queryKey, routine);
    queryClient.setQueryData(otherKey, routine);

    await refreshRoutine(queryClient, routine.id);

    expect(queryClient.getQueryState(queryKey)?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(otherKey)?.isInvalidated).toBe(false);
  });
});
