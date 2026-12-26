import { collapseWhitespace } from "../collapse-whitespace";

describe("collapseWhitespace", () => {
  it("removes the spaces a browser does not display", () => {
    expect(collapseWhitespace("  Deep   Work ")).toBe("Deep Work");
  });

  it("keeps single spaces and letter case", () => {
    expect(collapseWhitespace("Deep Work - 15m")).toBe("Deep Work - 15m");
  });
});
