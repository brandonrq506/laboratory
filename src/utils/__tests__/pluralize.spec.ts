import { pluralize } from "../pluralize";

describe("pluralize", () => {
  it("uses the singular wording for exactly one", () => {
    expect(pluralize(1, "a routine", "routines")).toBe("a routine");
  });

  it.each([0, 2])("uses the plural wording for %i", (count) => {
    expect(pluralize(count, "a routine", "routines")).toBe("routines");
  });
});
