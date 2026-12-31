import {
  ANSWER,
  REQUEST_WITHOUT_TASK_ID,
  STARTED_TASK,
} from "@/test/utils/serve-timer-changes";
import { HttpResponse, http } from "msw";

import { TASK_STATUS } from "@/features/tasks/types/task";
import { activities } from "@/test/store/activities";
import { apiRoutes } from "@/test/handlers/api-routes";
import { createDeferred } from "@/test/utils/create-deferred";
import { inProgressTasksQueryOptions } from "@/features/tasks/api/queries";
import { renderTimerListChanges } from "@/test/utils/render-timer-list-changes";
import { server } from "@/test/server";
import { waitFor } from "@testing-library/react";

describe("starting an activity", () => {
  it("keeps the started task running when an older download ends later", async () => {
    const view = await renderTimerListChanges();
    const olderDownload = createDeferred<void>();
    server.use(
      http.get(apiRoutes.tasks, async () => {
        await olderDownload.promise;
        return HttpResponse.json([]);
      }),
    );

    void view.queryClient.refetchQueries(inProgressTasksQueryOptions());
    view.list.current.createAndStart({
      activity_id: activities[0].id,
      start_time: "2025-05-03T09:00:00.000Z",
      status: TASK_STATUS.IN_PROGRESS,
    });
    await view.answer(REQUEST_WITHOUT_TASK_ID.CREATE_AND_START, ANSWER.SAVED);
    olderDownload.resolve();

    await waitFor(() =>
      expect(view.list.current.runningId).toBe(STARTED_TASK.id),
    );
  });
});
