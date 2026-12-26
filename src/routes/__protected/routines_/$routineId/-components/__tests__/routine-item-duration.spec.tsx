import { HttpResponse, http } from "msw";
import { screen, waitFor } from "@/test/test-utils";

import { apiRoutes } from "@/test/handlers/api-routes";
import { changingActivity } from "@/test/store/changing-activity";
import { getDurations } from "@/test/utils/get-durations";
import { renderAppAt } from "@/test/utils/render-app-at";
import { routines } from "@/test/store/routines";
import { secondsInMinute } from "date-fns/constants";
import { server } from "@/test/server";

vi.mock("@/libs/tanstack-devtools", () => ({
  TanStackDevtoolsWrapper: () => null,
}));

const makeRoutine = () => {
  const [firstItem, secondItem] = routines[0].routine_items;

  return {
    ...routines[0],
    routine_items: [
      {
        ...firstItem,
        item_name: changingActivity.name,
        item_exp_seconds: changingActivity.exp_seconds,
      },
      {
        ...secondItem,
        item_name: "Shower",
        item_exp_seconds: 5 * secondsInMinute,
      },
    ],
  };
};

const openEditRoutine = async () => {
  const routine = makeRoutine();
  const added: unknown[] = [];
  server.use(
    http.get(apiRoutes.routine, () => HttpResponse.json(routine)),
    http.get(apiRoutes.activities, () => HttpResponse.json([changingActivity])),
    http.post(apiRoutes.routineItems, async ({ request }) => {
      added.push(await request.json());
      return HttpResponse.json({}, { status: 201 });
    }),
  );
  const view = renderAppAt(`/routines/${routine.id}/edit`);
  await screen.findByText("Work");

  return { ...view, added };
};

const getWorkDuration = (name: string) =>
  getDurations("Work").getByRole("button", { name });

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

describe("the duration of a routine's item", () => {
  it("is plain text, whether its activity's time changes or not", async () => {
    await openEditRoutine();

    expect(screen.getByText("30m")).toBeVisible();
    expect(screen.getByText("5m")).toBeVisible();
    expect(screen.queryByRole("button", { name: /duration/ })).toBeNull();
  });
});

describe("adding an activity to a routine", () => {
  it.each([
    {
      chosen: "a duration",
      button: "45 minutes",
      seconds: { expected_seconds: 45 * secondsInMinute },
    },
    { chosen: "only its name", button: null, seconds: {} },
  ])("adds it with $chosen", async ({ button, seconds }) => {
    const { added, user } = await openEditRoutine();

    await user.click(screen.getByRole("link", { name: "Add Items" }));
    const option = await screen.findByRole("option", { name: "Work" });
    await user.click(button ? getWorkDuration(button) : option);

    await waitFor(() =>
      expect(added).toEqual([
        { activity_id: changingActivity.id, insert_mode: "append", ...seconds },
      ]),
    );
  });
});
