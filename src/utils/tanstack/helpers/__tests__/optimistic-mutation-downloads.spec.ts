import {
  LETTERS,
  UNCHANGED_LETTERS,
  createLetters,
} from "@/test/utils/create-letters";
import { type QueryClient, QueryObserver } from "@tanstack/react-query";
import { createDeferred } from "@/test/utils/create-deferred";
import { invalidateQueries } from "../invalidate-queries";

describe("downloads that overlap a change", () => {
  const LATER_LETTERS = ["letters", "later"];

  const showLettersDownloadedBy = (
    queryClient: QueryClient,
    download: () => Promise<string>,
    initialData?: string,
  ) =>
    new QueryObserver(queryClient, {
      queryKey: LATER_LETTERS,
      queryFn: download,
      initialData,
      staleTime: Infinity,
    }).subscribe(() => undefined);

  it("replaces a first download that started before the change was saved", async () => {
    const { remove, answer, queryClient } = createLetters();
    const firstDownload = createDeferred<string>();
    const download = vi
      .fn<() => Promise<string>>()
      .mockResolvedValue("bc")
      .mockReturnValueOnce(firstDownload.promise);

    showLettersDownloadedBy(queryClient, download);
    remove("a");
    await answer(["a", true]);
    firstDownload.resolve("abc");

    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
    expect(queryClient.getQueryData(LATER_LETTERS)).toBe("bc");
  });

  it("lets a download finish when the change doesn't touch its data", async () => {
    const { remove, answer, queryClient } = createLetters();
    const download = createDeferred<string>();

    showLettersDownloadedBy(queryClient, () => download.promise, "x");
    void queryClient.invalidateQueries({ queryKey: LATER_LETTERS });
    remove("a");
    download.resolve("xy");

    await vi.waitFor(() =>
      expect(queryClient.getQueryData(LATER_LETTERS)).toBe("xy"),
    );
    await answer(["a", true]);
  });
});

describe("invalidateQueries while a change is pending", () => {
  it("leaves the changed data for the end and refreshes the rest", async () => {
    const { remove, answer, queryClient, server } = createLetters();

    remove("a");
    await invalidateQueries(queryClient, { queryKey: LETTERS });

    expect(server.downloads).toBe(0);
    expect(queryClient.getQueryState(UNCHANGED_LETTERS)?.isInvalidated).toBe(
      true,
    );
    await answer(["a", true]);
    await vi.waitFor(() => expect(server.downloads).toBe(1));
  });
});
