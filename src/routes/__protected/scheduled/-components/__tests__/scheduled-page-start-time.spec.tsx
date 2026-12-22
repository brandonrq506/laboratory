import { act, fireEvent, screen, waitFor } from "@/test/test-utils";
import userEvent from "@testing-library/user-event";

import { HttpResponse, http } from "msw";
import { SCHEDULED_LIST_DATE, scheduledTasks } from "@/test/store/tasks";
import { ISO_DAY } from "@/features/day-windows/types/day-window";
import { apiRoutes } from "@/test/handlers/api-routes";
import { enterTimeAndLeaveInput } from "@/test/utils/enter-time-and-leave-input";
import { renderScheduledPage } from "@/test/utils/render-scheduled-page";
import { server } from "@/test/server";
import { unsetDayWindows } from "@/test/store/day-windows";

const TUESDAY = SCHEDULED_LIST_DATE;
const SATURDAY = "2030-01-19";
const SUNDAY = "2030-01-20";
const DAY_STARTS = new Map<number, string>([
  [ISO_DAY.TUESDAY, "08:00"],
  [ISO_DAY.WEDNESDAY, "10:00"],
  [ISO_DAY.SATURDAY, "09:15"],
]);

const typeStart = (value: string) =>
  fireEvent.change(screen.getByLabelText("Start at"), { target: { value } });

const findFirstTask = (time: string) =>
  screen.findByRole("link", {
    name: new RegExp(`${scheduledTasks[0].activity.display_name}.*${time}`),
  });

describe("scheduled page start time", () => {
  beforeEach(() => {
    vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    server.use(
      http.get(apiRoutes.dayWindows, () =>
        HttpResponse.json(
          unsetDayWindows.map((dayWindow) => ({
            ...dayWindow,
            day_start: DAY_STARTS.get(dayWindow.day_of_week) ?? null,
          })),
        ),
      ),
    );
  });

  afterEach(() => vi.restoreAllMocks());

  it.each([
    { date: TUESDAY, value: "08:00", time: "08:00 AM" },
    { date: SATURDAY, value: "09:15", time: "09:15 AM" },
  ])("starts $date at that day's Day Start", async ({ date, value, time }) => {
    const { input } = await renderScheduledPage(`/scheduled?date=${date}`);

    expect(input).toHaveValue(value);
    expect(await findFirstTask(time)).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /^Reset to/ }),
    ).not.toBeInTheDocument();
  });

  it("resets a changed start to the Day Start", async () => {
    const user = userEvent.setup();
    const { input } = await renderScheduledPage(`/scheduled?date=${TUESDAY}`);
    typeStart("06:30");
    expect(await findFirstTask("06:30 AM")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reset to 8:00 AM" }));

    expect(await findFirstTask("08:00 AM")).toBeInTheDocument();
    expect(input).toHaveValue("08:00");
    expect(
      screen.queryByRole("button", { name: /^Reset to/ }),
    ).not.toBeInTheDocument();
  });

  it("has nothing to reset once the Day Start is typed back", async () => {
    await renderScheduledPage(`/scheduled?date=${TUESDAY}`);
    typeStart("06:30");
    expect(
      await screen.findByRole("button", { name: "Reset to 8:00 AM" }),
    ).toBeInTheDocument();

    typeStart("08:00");

    expect(
      screen.queryByRole("button", { name: /^Reset to/ }),
    ).not.toBeInTheDocument();
  });

  it.each([
    { changedStart: null, value: "08:00", time: "08:00 AM" },
    { changedStart: "06:30", value: "06:30", time: "06:30 AM" },
  ])(
    "ignores an unfinished time and brings $value back on leaving",
    async ({ changedStart, value, time }) => {
      const { input } = await renderScheduledPage(`/scheduled?date=${TUESDAY}`);

      if (changedStart) typeStart(changedStart);
      typeStart("");
      expect(await findFirstTask(time)).toBeInTheDocument();
      expect(input).toHaveValue("");
      fireEvent.blur(input);

      await waitFor(() => expect(input).toHaveValue(value));
      expect(await findFirstTask(time)).toBeInTheDocument();
    },
  );

  it("keeps each date's changed start while moving between dates", async () => {
    const user = userEvent.setup();
    const { input } = await renderScheduledPage(`/scheduled?date=${TUESDAY}`);
    typeStart("06:30");

    await user.click(screen.getByRole("button", { name: "Next date" }));
    expect(await findFirstTask("10:00 AM")).toBeInTheDocument();
    expect(input).toHaveValue("10:00");

    await user.click(screen.getByRole("button", { name: "Previous date" }));
    expect(await findFirstTask("06:30 AM")).toBeInTheDocument();
    expect(input).toHaveValue("06:30");
  });

  it("keeps a changed start after opening and closing a task", async () => {
    const user = userEvent.setup();
    const { input, router } = await renderScheduledPage(
      `/scheduled?date=${TUESDAY}`,
    );
    typeStart("06:30");

    await user.click(await findFirstTask("06:30 AM"));
    expect(await screen.findByText("Open task")).toBeInTheDocument();
    expect(input).toHaveValue("06:30");
    act(() => router.history.back());

    await waitFor(() => {
      expect(screen.queryByText("Open task")).not.toBeInTheDocument();
    });
    expect(input).toHaveValue("06:30");
  });

  it("uses a Day Start changed in settings without a reload", async () => {
    const { router } = await renderScheduledPage(`/scheduled?date=${TUESDAY}`);
    const { href } = router.state.location;

    await act(() => router.history.push("/settings"));
    await screen.findByLabelText("Tuesday Day Start");
    enterTimeAndLeaveInput("Tuesday Day Start", "07:45");
    await act(() => router.history.push(href));

    expect(await findFirstTask("07:45 AM")).toBeInTheDocument();
    expect(screen.getByLabelText("Start at")).toHaveValue("07:45");
  });

  it("shows times only while a start is typed on a day without a Day Start", async () => {
    const { input } = await renderScheduledPage(`/scheduled?date=${SUNDAY}`);
    const { display_name } = scheduledTasks[0].activity;
    expect(await screen.findByText(display_name)).toBeInTheDocument();
    expect(input).toHaveValue("");
    expect(screen.queryByText(/\d (AM|PM)$/)).not.toBeInTheDocument();

    typeStart("07:00");
    expect(await findFirstTask("07:00 AM")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /^Reset to/ }),
    ).not.toBeInTheDocument();

    typeStart("");
    await waitFor(() => {
      expect(screen.queryByText(/\d (AM|PM)$/)).not.toBeInTheDocument();
    });
  });
});
