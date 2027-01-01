import { HttpResponse, http } from "msw";
import { screen, waitFor } from "@/test/test-utils";
import { activities } from "@/test/store/activities";
import { addMinutes } from "date-fns";
import { apiRoutes } from "@/test/handlers/api-routes";
import { renderAppAt } from "@/test/utils/render-app-at";
import { server } from "@/test/server";

const openIdleTimer = async () => {
  const downloads = { activities: 0, profile: 0, tasks: 0 };
  server.use(
    http.get(apiRoutes.tasks, () => {
      downloads.tasks += 1;
      return HttpResponse.json([]);
    }),
    http.get(apiRoutes.activities, () => {
      downloads.activities += 1;
      return HttpResponse.json(activities);
    }),
    http.get(apiRoutes.me, () => {
      downloads.profile += 1;
      return undefined;
    }),
  );
  renderAppAt("/timer");
  await screen.findByRole("button", { name: "Start Button" });
  await waitFor(() =>
    expect(downloads).toMatchObject({ activities: 1, profile: 1 }),
  );

  return downloads;
};

const returnAfter = (minutes: number) => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(addMinutes(new Date(), minutes));
  window.dispatchEvent(new Event("visibilitychange"));
};

describe("returning to an idle Timer", () => {
  it("downloads only the tasks after 10 minutes", async () => {
    const downloads = await openIdleTimer();

    const tasksBefore = downloads.tasks;
    returnAfter(10);

    await waitFor(() => expect(downloads.tasks).toBeGreaterThan(tasksBefore));
    expect(downloads).toMatchObject({ activities: 1, profile: 1 });
  });

  it("downloads the activities too after 20 minutes", async () => {
    const downloads = await openIdleTimer();

    returnAfter(20);

    await waitFor(() => expect(downloads.activities).toBe(2));
    expect(downloads.profile).toBe(1);
  });
});
