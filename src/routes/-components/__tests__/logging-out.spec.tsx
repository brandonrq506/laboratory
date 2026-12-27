import { HttpResponse, http } from "msw";
import { TASK_STATUS, type TaskAPI } from "@/features/tasks/types/task";
import { screen, waitFor } from "@/test/test-utils";

import { apiRoutes } from "@/test/handlers/api-routes";
import { apiV1 } from "@/libs/axios";
import { createDeferred } from "@/test/utils/create-deferred";
import { renderAppWithRealAuthAt } from "@/test/utils/render-app-with-real-auth-at";
import { resetInterceptors } from "@/libs/auth-interceptors";
import { scheduledTasks } from "@/test/store/tasks";
import { server } from "@/test/server";
import { timerScheduledTasksQueryOptions } from "@/features/tasks/api/queries";

vi.mock("@/libs/tanstack-devtools", () => ({
  TanStackDevtoolsWrapper: () => null,
}));

const unauthorized = () =>
  HttpResponse.json({ error: "Unauthorized" }, { status: 401 });

const nameTask = (name: string): TaskAPI => ({
  ...scheduledTasks[0],
  activity: { ...scheduledTasks[0].activity, name },
  routine_application: null,
});

const serveScheduledTask = (name: string, ready = Promise.resolve()) => {
  const answer = vi.fn(async () => {
    await ready;
    return HttpResponse.json([nameTask(name)]);
  });
  server.use(
    http.get(apiRoutes.tasks, ({ request }) => {
      const { searchParams } = new URL(request.url);
      return searchParams.get("filter[status][eq]") === TASK_STATUS.SCHEDULED
        ? answer()
        : HttpResponse.json([]);
    }),
  );

  return answer;
};

const openTimerAsFirstAccount = async () => {
  server.use(
    http.post(
      apiRoutes.refreshSession,
      () => HttpResponse.json({ access_token: "first" }),
      { once: true },
    ),
  );
  serveScheduledTask("First account's task");
  const view = renderAppWithRealAuthAt("/timer");
  await screen.findByRole("link", { name: /^First account's task/ });

  return view;
};

type App = Awaited<ReturnType<typeof openTimerAsFirstAccount>>;

const tapLogout = async ({ router, user }: App) => {
  const [button] = screen.getAllByRole("button", { name: "Logout Button" });
  await user.click(button);
  await waitFor(() => expect(router.state.location.href).toBe("/login"));
};

const rejectSession = async () => {
  server.use(
    http.get(apiRoutes.tasks, unauthorized),
    http.get(apiRoutes.activities, unauthorized),
  );
  window.dispatchEvent(new Event("visibilitychange"));
  await screen.findByRole("heading", { name: "Login" });
  server.resetHandlers();
};

const logInAsSecondAccount = async ({ user }: App) => {
  server.use(
    http.post(apiRoutes.session, () =>
      HttpResponse.json({ access_token: "second" }, { status: 201 }),
    ),
  );
  await user.type(await screen.findByLabelText("Email"), "second@example.com");
  await user.type(screen.getByLabelText("Password"), "password");
  await user.click(screen.getByRole("button", { name: "Sign In" }));
};

const expectOnlySecondAccountsTask = async (app: App) => {
  const download = createDeferred<void>();
  const answer = serveScheduledTask("Second account's task", download.promise);

  await logInAsSecondAccount(app);
  await waitFor(() => expect(answer).toHaveBeenCalled());
  await screen.findByRole("heading", { name: "Today's Completed Tasks" });
  expect(screen.queryByText("First account's task")).not.toBeInTheDocument();

  download.resolve();
  expect(await screen.findByText("Second account's task")).toBeInTheDocument();
  expect(screen.queryByText("First account's task")).not.toBeInTheDocument();
};

beforeEach(() => {
  resetInterceptors();
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

const letLateAnswersArrive = () => apiV1.get("/tasks");

const getScheduledTasks = ({ queryClient }: App) =>
  queryClient.getQueryData(timerScheduledTasksQueryOptions().queryKey);

describe("Logging out", () => {
  it("opens the login page by itself when the server rejects the session", async () => {
    const { router } = await openTimerAsFirstAccount();

    await rejectSession();

    expect(router.state.location.search).toEqual({ redirect: "/timer" });
    expect(screen.queryByText("First account's task")).not.toBeInTheDocument();
  });

  it("logs out once when the server rejects several downloads together", async () => {
    const { router } = await openTimerAsFirstAccount();
    const recheckRoute = vi.spyOn(router, "invalidate");

    await rejectSession();

    expect(recheckRoute).toHaveBeenCalledOnce();
  });

  it("opens the login page from the logout button, and removes what was downloaded", async () => {
    const app = await openTimerAsFirstAccount();

    await tapLogout(app);

    expect(screen.getByRole("heading", { name: "Login" })).toBeInTheDocument();
    expect(getScheduledTasks(app)).toBeUndefined();
  });

  it("never shows the previous account's tasks after the logout button", async () => {
    const app = await openTimerAsFirstAccount();
    await tapLogout(app);

    await expectOnlySecondAccountsTask(app);
  });

  it("never shows the previous account's tasks after a rejected session", async () => {
    const app = await openTimerAsFirstAccount();
    await rejectSession();

    await expectOnlySecondAccountsTask(app);
  });

  it("keeps the login page until the page the user was on is downloaded again", async () => {
    const app = await openTimerAsFirstAccount();
    await app.user.click(screen.getByRole("link", { name: "Activities" }));
    await screen.findByRole("heading", { name: "Activities" });
    await rejectSession();
    const download = createDeferred<void>();
    const answer = vi.fn(async () => {
      await download.promise;
      return HttpResponse.json([]);
    });
    server.use(http.get(apiRoutes.activities, answer));

    await logInAsSecondAccount(app);
    await waitFor(() => expect(answer).toHaveBeenCalled());

    expect(screen.getByRole("heading", { name: "Login" })).toBeInTheDocument();
    download.resolve();
    expect(
      await screen.findByRole("heading", { name: "Activities" }),
    ).toBeInTheDocument();
  });

  it("never shows the previous account's tasks when their last change fails after the next login", async () => {
    const app = await openTimerAsFirstAccount();
    const deletion = createDeferred<void>();
    const failDeletion = vi.fn(async () => {
      await deletion.promise;
      return HttpResponse.json(null, { status: 500 });
    });
    server.use(http.delete(apiRoutes.task, failDeletion));
    await app.user.click(screen.getByRole("button", { name: "Delete Task" }));
    await tapLogout(app);
    await expectOnlySecondAccountsTask(app);

    deletion.resolve();
    await failDeletion.mock.results[0].value;
    await letLateAnswersArrive();

    expect(getScheduledTasks(app)).toEqual([nameTask("Second account's task")]);
    expect(app.queryClient.isMutating()).toBe(0);
  });
});
