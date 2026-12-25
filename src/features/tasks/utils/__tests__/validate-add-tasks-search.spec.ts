import { INSERT_MODE } from "../../types/task";
import { validateAddTasksSearch } from "../validate-add-tasks-search";

describe("validateAddTasksSearch", () => {
  it("keeps the insert mode and the new activity's name", () => {
    expect(
      validateAddTasksSearch({
        insertMode: INSERT_MODE.PREPEND,
        newActivity: "Yoga",
      }),
    ).toEqual({ insertMode: INSERT_MODE.PREPEND, newActivity: "Yoga" });
  });

  it("drops values it doesn't know", () => {
    expect(
      validateAddTasksSearch({ insertMode: "sideways", newActivity: 5 }),
    ).toEqual({});
  });
});
