import {
  SECOND_LETTER_LIST,
  UNCHANGED_LETTERS,
  createLetters,
} from "@/test/utils/create-letters";

describe("optimisticMutation", () => {
  it("keeps every change until the last one finishes, then downloads once", async () => {
    const { remove, answer, shown, server } = createLetters();

    remove("a");
    remove("b");
    await vi.waitFor(() => expect(shown()).toBe("c"));
    await answer(["a", true]);
    expect(server.downloads).toBe(0);
    await answer(["b", true]);

    await vi.waitFor(() => expect(server.downloads).toBe(1));
    expect(shown()).toBe("c");
  });

  it("downloads once when the last two finish at the same moment", async () => {
    const { remove, answer, shown, server } = createLetters();

    remove("a");
    remove("b");
    await answer(["a", true], ["b", true]);

    await vi.waitFor(() => expect(server.downloads).toBe(1));
    expect(shown()).toBe("c");
  });

  it.each([
    { failsFirst: "a", failsLast: "b", afterFirstFailure: "ac" },
    { failsFirst: "b", failsLast: "a", afterFirstFailure: "bc" },
  ])(
    "undoes only $failsFirst, then $failsLast, when both fail",
    async ({ failsFirst, failsLast, afterFirstFailure }) => {
      const { remove, answer, shown } = createLetters();

      remove("a");
      remove("b");
      await answer([failsFirst, false]);
      expect(shown()).toBe(afterFirstFailure);
      await answer([failsLast, false]);

      expect(shown()).toBe("abc");
    },
  );

  it("removes what only the failed change had added to the cache", async () => {
    const { remove, answer, queryClient } = createLetters();
    const removedKey = (letter: string) => ["letters", "removed", letter];

    remove("a");
    remove("b");
    await answer(["a", false]);

    expect(queryClient.getQueryData(removedKey("a"))).toBeUndefined();
    expect(queryClient.getQueryData(removedKey("b"))).toBe(true);
  });

  it("puts back a list that was opened after the first change", async () => {
    const { remove, answer, queryClient } = createLetters();
    const secondList = () => queryClient.getQueryData(SECOND_LETTER_LIST);

    remove("a");
    queryClient.setQueryData(SECOND_LETTER_LIST, "bcd");
    remove("b");
    expect(secondList()).toBe("cd");
    await answer(["b", false]);

    expect(secondList()).toBe("bcd");
  });

  it("keeps what another save wrote to data the changes never touched", async () => {
    const { remove, answer, queryClient } = createLetters();

    remove("a");
    remove("b");
    queryClient.setQueryData(UNCHANGED_LETTERS, "wxyz");
    await answer(["a", false]);

    expect(queryClient.getQueryData(UNCHANGED_LETTERS)).toBe("wxyz");
  });

  it("starts from the latest data once the earlier changes finished", async () => {
    const { remove, answer, shown, server } = createLetters();

    remove("a");
    await answer(["a", true]);
    await vi.waitFor(() => expect(server.downloads).toBe(1));
    remove("b");
    await answer(["b", false]);

    expect(shown()).toBe("bc");
  });
});
