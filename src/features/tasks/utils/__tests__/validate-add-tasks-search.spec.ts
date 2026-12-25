import { validateAddTasksSearch } from "../validate-add-tasks-search";

describe("validateAddTasksSearch", () => {
  it("keeps the new activity's name", () => {
    expect(validateAddTasksSearch({ newActivity: "Yoga" })).toEqual({
      newActivity: "Yoga",
    });
  });

  it("drops a name that isn't text", () => {
    expect(validateAddTasksSearch({ newActivity: 5 })).toEqual({});
  });
});
