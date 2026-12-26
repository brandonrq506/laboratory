/** Opens the form that adds or edits an Activity, and reads how long it takes. */
import { HttpResponse, http } from "msw";
import { screen, waitFor, within } from "@/test/test-utils";

import type { ActivityWithCategory } from "@/features/activities/types/activity";
import { activities } from "@/test/store/activities";
import { apiRoutes } from "@/test/handlers/api-routes";
import { changingActivity } from "@/test/store/changing-activity";
import { renderAppAt } from "./render-app-at";
import { secondsInHour } from "date-fns/constants";
import { server } from "@/test/server";

export const sameTimeActivity = { ...activities[0], exp_seconds: 1200 };
export const threeDurationsActivity = {
  ...changingActivity,
  exp_seconds_options: changingActivity.exp_seconds_options.filter(
    (seconds) => seconds < secondsInHour,
  ),
};

export const openActivityForm = async (saved?: ActivityWithCategory) => {
  const sent: unknown[] = [];
  const save = async ({ request }: { request: Request }) => {
    sent.push(await request.json());
    return HttpResponse.json(saved ?? sameTimeActivity);
  };

  server.use(
    http.get(apiRoutes.activity, () => HttpResponse.json(saved)),
    http.patch(apiRoutes.activity, save),
    http.post(apiRoutes.activities, save),
  );

  const { router, user } = renderAppAt(
    saved ? `/activities/${saved.id}/edit` : "/activities/new",
  );
  await screen.findByRole("dialog");

  const submit = () =>
    user.click(screen.getByRole("button", { name: /^(Add|Update) Activity$/ }));

  const submitAndWait = async () => {
    await submit();
    await waitFor(() =>
      expect(router.state.location.pathname).toBe("/activities"),
    );

    return sent[0];
  };

  return { sent, submit, submitAndWait, user };
};

export const getAnswer = (name: "Same every time" | "It changes") =>
  screen.getByRole("radio", { name });

export const getDurationOptions = () =>
  within(screen.getByRole("radiogroup", { name: "Durations in minutes" }))
    .getAllByRole<HTMLInputElement>("radio")
    .map(({ value }) => Number(value));

export const getUsualDuration = () =>
  screen.getByRole("radio", { checked: true, name: /minutes$/ });
