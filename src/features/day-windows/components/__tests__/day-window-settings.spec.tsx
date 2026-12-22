import { HttpResponse, http } from "msw";
import { fireEvent, render, screen, waitFor } from "@/test/test-utils";
import { Suspense } from "react";
import userEvent from "@testing-library/user-event";

import { DayWindowSettings } from "../day-window-settings";
import type { DayWindowTimes } from "../../types/day-window";
import { apiRoutes } from "@/test/handlers/api-routes";
import { enterTimeAndLeaveInput } from "@/test/utils/enter-time-and-leave-input";
import { server } from "@/test/server";
import { unsetDayWindows } from "@/test/store/day-windows";

const INVALID_MESSAGE = "Day End must be later than Day Start";

const trackSaves = () => {
  const saves: { day: string; times: DayWindowTimes }[] = [];

  server.use(
    http.put<{ dayOfWeek: string }, DayWindowTimes>(
      apiRoutes.dayWindow,
      async ({ params, request }) => {
        saves.push({
          day: params.dayOfWeek,
          times: await request.clone().json(),
        });
      },
    ),
  );

  return saves;
};

const renderSettings = () =>
  render(
    <Suspense>
      <DayWindowSettings />
    </Suspense>,
  );

describe("DayWindowSettings", () => {
  it("lists every day from Monday to Sunday with empty times when nothing is saved", async () => {
    server.use(
      http.get(apiRoutes.dayWindows, () => HttpResponse.json(unsetDayWindows)),
    );
    renderSettings();

    expect(
      await screen.findByRole("heading", { name: "Day Window" }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("listitem").map((row) => row.textContent),
    ).toEqual(
      [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ].map((day): unknown => expect.stringContaining(day)),
    );
    expect(screen.getByLabelText("Monday Day Start")).toHaveValue("");
    expect(screen.getByLabelText("Sunday Day End")).toHaveValue("");
  });

  it("saves both of a day's times only after leaving the input", async () => {
    const saves = trackSaves();
    renderSettings();
    const input = await screen.findByLabelText("Monday Day Start");

    fireEvent.change(input, { target: { value: "07:00" } });
    expect(saves).toEqual([]);
    fireEvent.blur(input);

    await waitFor(() => {
      expect(saves).toEqual([
        { day: "1", times: { day_start: "07:00", day_end: "22:00" } },
      ]);
    });
  });

  it("does not save a day that was left unchanged", async () => {
    const saves = trackSaves();
    renderSettings();

    fireEvent.blur(await screen.findByLabelText("Monday Day Start"));
    enterTimeAndLeaveInput("Tuesday Day End", "21:00");

    await waitFor(() => {
      expect(saves).toEqual([
        { day: "2", times: { day_start: null, day_end: "21:00" } },
      ]);
    });
  });

  it("saves a cleared time as unset", async () => {
    const saves = trackSaves();
    renderSettings();
    await screen.findByLabelText("Monday Day End");

    enterTimeAndLeaveInput("Monday Day End", "");

    await waitFor(() => {
      expect(saves).toEqual([
        { day: "1", times: { day_start: "06:00", day_end: null } },
      ]);
    });
  });

  it.each(["06:00", "05:59"])(
    "flags a Day End of %s for a 06:00 start, saves nothing, and recovers when the start moves earlier",
    async (dayEnd) => {
      const user = userEvent.setup();
      const saves = trackSaves();
      renderSettings();
      const dayEndInput = await screen.findByLabelText("Monday Day End");

      await user.click(dayEndInput);
      fireEvent.change(dayEndInput, { target: { value: dayEnd } });
      await user.tab();

      expect(await screen.findByText(INVALID_MESSAGE)).toBeInTheDocument();
      expect(dayEndInput).toBeInvalid();
      expect(dayEndInput).not.toHaveFocus();
      expect(saves).toEqual([]);

      enterTimeAndLeaveInput("Monday Day Start", "05:00");

      await waitFor(() => {
        expect(saves).toEqual([
          { day: "1", times: { day_start: "05:00", day_end: dayEnd } },
        ]);
      });
      expect(screen.queryByText(INVALID_MESSAGE)).not.toBeInTheDocument();
    },
  );

  it("still saves other days while one day is invalid", async () => {
    const saves = trackSaves();
    renderSettings();
    await screen.findByLabelText("Monday Day End");

    enterTimeAndLeaveInput("Monday Day End", "05:00");
    expect(await screen.findByText(INVALID_MESSAGE)).toBeInTheDocument();
    enterTimeAndLeaveInput("Saturday Day Start", "08:00");

    await waitFor(() => {
      expect(saves).toEqual([
        { day: "6", times: { day_start: "08:00", day_end: null } },
      ]);
    });
    expect(screen.getByLabelText("Monday Day End")).toHaveValue("05:00");
  });

  it("restores only the day whose save failed", async () => {
    server.use(
      http.put(apiRoutes.dayWindow, ({ params }) =>
        params.dayOfWeek === "1"
          ? HttpResponse.json(null, { status: 500 })
          : undefined,
      ),
    );
    renderSettings();
    await screen.findByLabelText("Monday Day Start");

    enterTimeAndLeaveInput("Monday Day Start", "09:00");
    enterTimeAndLeaveInput("Tuesday Day Start", "10:00");

    expect(
      await screen.findByText(
        "Could not save Monday. Its previous times were restored.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Monday Day Start")).toHaveValue("06:00");
    expect(screen.getByLabelText("Tuesday Day Start")).toHaveValue("10:00");
  });
});
