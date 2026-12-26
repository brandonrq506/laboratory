import { QueryClient } from "@tanstack/react-query";

import {
  routineByIdQueryOptions,
  routineListQueryOptions,
  routineNestableCandidateListQueryOptions,
} from "../../api/queries";
import { refreshRoutines } from "../refresh-routines";
import { routines } from "@/test/store/routines";

const [routine] = routines;

describe("refreshRoutines", () => {
  it("reloads the routine list while no screen shows it", async () => {
    const queryClient = new QueryClient();
    const loadList = vi.fn().mockResolvedValue(routines);
    await queryClient.query({
      ...routineListQueryOptions(),
      queryFn: loadList,
      staleTime: "static",
    });

    await refreshRoutines(queryClient);

    expect(loadList).toHaveBeenCalledTimes(2);
  });

  it("does not reload what another routine could contain", async () => {
    const queryClient = new QueryClient();
    const loadCandidates = vi.fn().mockResolvedValue([]);
    await queryClient.query({
      ...routineNestableCandidateListQueryOptions(99),
      queryFn: loadCandidates,
    });

    await refreshRoutines(queryClient);

    expect(loadCandidates).toHaveBeenCalledTimes(1);
  });

  it("reloads a routine while no screen shows it", async () => {
    const queryClient = new QueryClient();
    const loadRoutine = vi.fn().mockResolvedValue(routine);
    await queryClient.query({
      ...routineByIdQueryOptions(routine.id),
      queryFn: loadRoutine,
    });

    await refreshRoutines(queryClient);

    expect(loadRoutine).toHaveBeenCalledTimes(2);
  });
});
