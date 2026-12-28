import { addSeconds, parseISO } from "date-fns";
import { render, screen } from "@/test/test-utils";
import { secondsInHour, secondsInMinute } from "date-fns/constants";

import { TimerTime } from "../timer-time";
import { USER_PREFERENCE_KEY } from "@/features/user-preferences/types/user-preference";

import { apiRoutes } from "@/test/handlers/api-routes";
import { http } from "msw";
import { mockUserPreferencesResponse } from "@/test/handlers/user-preference";
import { server } from "@/test/server";
import { userPreferences } from "@/test/store/user-preferences";

const START_TIME = "2030-01-15T10:00:00.000Z";
const LATE_CLASS = "text-danger-emphasis";

const renderHourTask = ({
  secondsSinceStart,
  showsTimeLeft,
}: {
  secondsSinceStart: number;
  showsTimeLeft: boolean;
}) => {
  vi.setSystemTime(addSeconds(parseISO(START_TIME), secondsSinceStart));
  server.use(
    http.get(apiRoutes.userPreferences, () =>
      mockUserPreferencesResponse(
        userPreferences.map((preference) =>
          preference.key === USER_PREFERENCE_KEY.SHOW_REMAINING_TIME
            ? { ...preference, value: String(showsTimeLeft) }
            : preference,
        ),
      ),
    ),
  );

  render(<TimerTime start_time={START_TIME} exp_seconds={secondsInHour} />);
};

const SIX_MINUTES_TEN_LATE = secondsInHour + 6 * secondsInMinute + 10;

describe("TimerTime", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    { showsTimeLeft: true, expected: "24:10" },
    { showsTimeLeft: false, expected: "35:50" },
  ])(
    "shows $expected without red before time is up",
    async ({ showsTimeLeft, expected }) => {
      renderHourTask({ secondsSinceStart: 2150, showsTimeLeft });

      expect(await screen.findByText(expected)).not.toHaveClass(LATE_CLASS);
    },
  );

  it.each([
    { showsTimeLeft: true, expected: "−06:10" },
    { showsTimeLeft: false, expected: "01:06h" },
  ])(
    "shows $expected in red when late",
    async ({ showsTimeLeft, expected }) => {
      renderHourTask({
        secondsSinceStart: SIX_MINUTES_TEN_LATE,
        showsTimeLeft,
      });

      expect(await screen.findByText(expected)).toHaveClass(LATE_CLASS);
    },
  );
});
