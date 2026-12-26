import { HttpResponse, http } from "msw";
import {
  STUDY_START,
  getRow,
  minutesAfterStudyStart,
  openTasksPage,
  queryExpectedTimeOptions,
  queryPickedTime,
} from "@/test/utils/open-tasks-page";
import { screen, waitFor } from "@/test/test-utils";

import { apiRoutes } from "@/test/handlers/api-routes";
import { createDeferred } from "@/test/utils/create-deferred";
import { parseISO } from "date-fns";
import { secondsInMinute } from "date-fns/constants";
import { server } from "@/test/server";

vi.mock("@/libs/tanstack-devtools", () => ({
  TanStackDevtoolsWrapper: () => null,
}));

beforeEach(() => {
  vi.useFakeTimers({ now: parseISO(STUDY_START), toFake: ["Date"] });
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const getOptions = () =>
  screen
    .getAllByRole("button", { name: /^\d+ minutes$/ })
    .map(({ textContent }) => textContent);

describe("the expected time of a waiting task", () => {
  it("is plain text in its row, which opens the form", async () => {
    const { openForm, router } = await openTasksPage("/timer");

    expect(getRow("Work")).toHaveTextContent("30m");
    expect(screen.queryByRole("button", { name: /minutes/ })).toBeNull();

    await openForm("Work");

    expect(router.state.location.pathname).toMatch(/^\/timer\/\d+\/edit$/);
    expect(getOptions()).toEqual(["15", "30", "45", "60"]);
    expect(queryPickedTime()).toHaveTextContent("30");
  });

  it("changes with Update Task and moves the tasks below", async () => {
    const { edits, openForm, pick, router, update } =
      await openTasksPage("/timer");
    expect(getRow("Write")).toHaveTextContent(minutesAfterStudyStart(60));

    await openForm("Work");
    await pick(45);
    expect(screen.getByRole("status")).toHaveTextContent("45m");
    expect(edits).toEqual([]);
    await update();

    await waitFor(() => expect(router.state.location.pathname).toBe("/timer"));
    expect(getRow("Work")).toHaveTextContent("45m");
    expect(getRow("Write")).toHaveTextContent(minutesAfterStudyStart(75));
    expect(getRow("Write")).toHaveTextContent("1h");
    await waitFor(() =>
      expect(edits).toEqual([
        expect.objectContaining({ expected_seconds: 45 * secondsInMinute }),
      ]),
    );
  });

  it("isn't sent when only the note changes", async () => {
    const { edits, openForm, update, user } = await openTasksPage("/timer");

    await openForm("Work");
    await user.type(screen.getByLabelText("Notes"), "Bring the laptop");
    await update();

    await waitFor(() => expect(edits).toHaveLength(1));
    expect(edits[0]).not.toHaveProperty("expected_seconds");
  });

  it("stays readable when it is no longer one of the durations", async () => {
    const { edits, openForm, update } = await openTasksPage(
      "/timer",
      ([running, first, ...rest]) => [
        running,
        { ...first, expected_seconds: 40 * secondsInMinute },
        ...rest,
      ],
    );

    await openForm("Work");
    expect(screen.getByRole("status")).toHaveTextContent("40m");
    expect(queryPickedTime()).toBeNull();
    await update();

    await waitFor(() => expect(edits).toHaveLength(1));
    expect(edits[0]).not.toHaveProperty("expected_seconds");
    expect(getRow("Work")).toHaveTextContent("40m");
  });

  it("is only text when the activity takes the same time every time", async () => {
    const { openForm } = await openTasksPage("/timer");

    await openForm("Shower");

    expect(screen.getByRole("dialog")).toHaveTextContent("30m");
    expect(queryExpectedTimeOptions()).toBeNull();
  });

  it("goes back to the previous one when it can't be saved", async () => {
    const { openForm, pick, update } = await openTasksPage("/timer");
    const response = createDeferred<void>();
    server.use(
      http.patch(apiRoutes.task, async () => {
        await response.promise;
        return HttpResponse.json({}, { status: 500 });
      }),
    );

    await openForm("Work");
    await pick(45);
    await update();
    await waitFor(() => expect(getRow("Work")).toHaveTextContent("45m"));
    response.resolve();

    await waitFor(() => expect(getRow("Work")).toHaveTextContent("30m"));
  });

  it("changes on another day too", async () => {
    const { openForm, pick, router, update } = await openTasksPage(
      "/scheduled?date=2030-01-19",
    );

    await openForm("Work");
    await pick(60);
    await update();

    await waitFor(() =>
      expect(router.state.location.pathname).toBe("/scheduled"),
    );
    expect(getRow("Work")).toHaveTextContent("1h");
    expect(getRow("Shower")).toHaveTextContent("30m");
  });
});
