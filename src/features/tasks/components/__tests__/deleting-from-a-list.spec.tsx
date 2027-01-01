import { HttpResponse, http } from "msw";
import { SCHEDULED_LIST_DATE, scheduledTasks } from "@/test/store/tasks";
import { screen, waitFor } from "@/test/test-utils";
import { apiRoutes } from "@/test/handlers/api-routes";
import { createDeferred } from "@/test/utils/create-deferred";
import { renderAppAt } from "@/test/utils/render-app-at";
import { server } from "@/test/server";

const tasks = ["Read", "Write", "Walk"].map((name, index) => ({
  ...scheduledTasks[index],
  activity: { ...scheduledTasks[index].activity, name },
  end_time: "2025-05-03T09:30:00.000Z",
  routine_application: null,
  start_time: "2025-05-03T09:00:00.000Z",
}));
const [, write] = tasks;

const openList = async (url: string) => {
  const deletedIds: unknown[] = [];
  const answer = createDeferred<void>();
  server.use(
    http.get(apiRoutes.tasks, () => HttpResponse.json(tasks)),
    http.delete(apiRoutes.task, async ({ params }) => {
      deletedIds.push(params.taskId);
      await answer.promise;
      return new HttpResponse(null, { status: 204 });
    }),
  );
  const { user } = renderAppAt(url);
  await screen.findByRole("link", { name: /^Write/ });

  const askToDeleteWrite = async () => {
    const [, deleteWrite] = screen.getAllByRole("button", {
      name: "Delete Task",
    });
    await user.click(deleteWrite);
    await screen.findByRole("dialog", { name: "Delete Task" });
  };

  return { answer: answer.resolve, askToDeleteWrite, deletedIds, user };
};

describe.each([
  { list: "history", url: `/history?date=${SCHEDULED_LIST_DATE}` },
  { list: "a future date", url: `/scheduled?date=${SCHEDULED_LIST_DATE}` },
])("deleting a task from $list", ({ url }) => {
  it("deletes the picked task, and closes the dialog before the server answers", async () => {
    const { answer, askToDeleteWrite, deletedIds, user } = await openList(url);

    await askToDeleteWrite();
    await user.click(screen.getByRole("button", { name: "Confirm" }));

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(
      screen.queryByRole("link", { name: /^Write/ }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^Read/ })).toBeInTheDocument();
    await waitFor(() => expect(deletedIds).toEqual([String(write.id)]));
    answer();
  });

  it("keeps the task when the user cancels", async () => {
    const { askToDeleteWrite, deletedIds, user } = await openList(url);

    await askToDeleteWrite();
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    expect(screen.getByRole("link", { name: /^Write/ })).toBeInTheDocument();
    expect(deletedIds).toEqual([]);
  });
});
