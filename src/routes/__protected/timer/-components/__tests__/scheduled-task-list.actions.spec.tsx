import { render, screen, waitFor } from "@/test/test-utils";
import userEvent from "@testing-library/user-event";

import type * as TanStackReactRouter from "@tanstack/react-router";
import {
  type ScheduledTaskAPI,
  TASK_STATUS,
} from "@/features/tasks/types/task";
import { inProgressTasks, scheduledTasks } from "@/test/store/tasks";
import { ScheduledTaskList } from "../scheduled-task-list";

import { HttpResponse, http } from "msw";
import { apiRoutes } from "@/test/handlers/api-routes";
import { createDeferred } from "@/test/utils/create-deferred";
import { server } from "@/test/server";

vi.mock("@tanstack/react-router", async (importOriginal) => ({
  ...(await importOriginal<typeof TanStackReactRouter>()),
  Link: (props: React.ComponentProps<"a">) => <a {...props} />,
}));

const NOW = new Date("2025-05-03T09:00:00.000Z");

const setupTasksServer = ({
  scheduled,
  inProgress = [],
}: {
  scheduled: ScheduledTaskAPI[];
  inProgress?: typeof inProgressTasks;
}) => {
  server.use(
    http.get(apiRoutes.tasks, ({ request }) => {
      const status = new URL(request.url).searchParams.get(
        "filter[status][eq]",
      );

      if (status === TASK_STATUS.SCHEDULED)
        return HttpResponse.json(scheduled, { status: 200 });
      if (status === TASK_STATUS.IN_PROGRESS)
        return HttpResponse.json(inProgress, { status: 200 });

      return HttpResponse.json([], { status: 200 });
    }),
  );
};

describe("ScheduledTaskList actions", () => {
  const [first, second] = scheduledTasks;

  beforeEach(() => {
    // Only Date: faking timers breaks waitFor and MSW.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
  });

  describe("task action button", () => {
    it.each([
      { when: "nothing is running", inProgress: [] },
      { when: "another task is running", inProgress: inProgressTasks },
    ])(
      "starts the task when $when, and removes its row before the response",
      async ({ inProgress }) => {
        setupTasksServer({ scheduled: [first, second], inProgress });

        const response = createDeferred<void>();
        const starts: unknown[] = [];
        server.use(
          http.post(apiRoutes.taskActivate, async ({ params, request }) => {
            starts.push({ taskId: params.taskId, body: await request.json() });
            await response.promise;
            return HttpResponse.json({});
          }),
        );
        const user = userEvent.setup();

        render(<ScheduledTaskList />);

        const [startFirst] = await screen.findAllByRole("button", {
          name: "Start task",
        });
        await user.click(startFirst);

        await waitFor(() => {
          expect(
            screen.queryByText(first.activity.name),
          ).not.toBeInTheDocument();
        });
        expect(screen.getByText(second.activity.name)).toBeVisible();
        await waitFor(() => {
          expect(starts).toEqual([
            {
              taskId: String(first.id),
              body: { timestamp: NOW.toISOString() },
            },
          ]);
        });

        response.resolve();
      },
    );
  });
});
