import { HttpResponse, delay, http } from "msw";
import { act, screen, waitFor } from "@/test/test-utils";
import { TASK_STATUS } from "@/features/tasks/types/task";
import { activities } from "@/test/store/activities";
import { apiRoutes } from "@/test/handlers/api-routes";
import { apiV1 } from "@/libs/axios";
import { createDeferred } from "@/test/utils/create-deferred";
import { inProgressTasks } from "@/test/store/tasks";
import { renderAppAt } from "@/test/utils/render-app-at";
import { server } from "@/test/server";

const [activity] = activities;

const openIdleTimerAndPickActivity = async () => {
  server.use(
    http.get(apiRoutes.tasks, () => HttpResponse.json([])),
    http.post(apiRoutes.taskCreateAndStart, () =>
      HttpResponse.json(inProgressTasks[0], { status: 201 }),
    ),
  );
  const { user } = renderAppAt("/timer");
  await user.type(
    await screen.findByRole("combobox", { name: "Activities" }),
    activity.name,
  );
  await user.click(await screen.findByRole("option", { name: activity.name }));

  const start = () =>
    user.click(screen.getByRole("button", { name: "Start Button" }));

  return { start };
};

const letLateAnswersArrive = () => act(() => apiV1.get("/activities"));

describe("starting an activity", () => {
  it("shows the running task as soon as the server saves it", async () => {
    const { start } = await openIdleTimerAndPickActivity();
    server.use(http.get(apiRoutes.tasks, () => delay("infinite")));

    await start();

    expect(
      await screen.findByRole("button", { name: "Stop button" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Start Button" }),
    ).not.toBeInTheDocument();
  });

  it("keeps the task running when an older download ends later", async () => {
    const { start } = await openIdleTimerAndPickActivity();
    const olderDownload = createDeferred<void>();
    const answerOlderDownload = vi.fn(async () => {
      await olderDownload.promise;
      return HttpResponse.json([]);
    });
    server.use(
      http.get(apiRoutes.tasks, ({ request }) =>
        request.url.includes(TASK_STATUS.IN_PROGRESS)
          ? answerOlderDownload()
          : HttpResponse.json([]),
      ),
    );
    window.dispatchEvent(new Event("visibilitychange"));
    await waitFor(() => expect(answerOlderDownload).toHaveBeenCalled());

    await start();
    await screen.findByRole("button", { name: "Stop button" });
    olderDownload.resolve();
    await letLateAnswersArrive();

    expect(
      screen.getByRole("button", { name: "Stop button" }),
    ).toBeInTheDocument();
  });
});
