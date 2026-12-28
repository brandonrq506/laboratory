/**
 * A cache of letters whose removals are saved only when the spec answers them,
 * so `optimisticMutation` can be tested without any feature.
 */
import {
  MutationObserver,
  type QueryClient,
  QueryObserver,
} from "@tanstack/react-query";
import { createDeferred } from "./create-deferred";
import { createTestQueryClient } from "./query-client";
import { optimisticMutation } from "@/utils/tanstack/helpers/optimistic-mutation";

export const LETTERS = ["letters"];
export const LETTER_LIST = ["letters", "list"];
export const SECOND_LETTER_LIST = ["letters", "second list"];
export const UNCHANGED_LETTERS = ["letters", "unchanged"];

type Result = [letter: string, isSaved: boolean];

const createLetterServer = () => {
  const answers = new Map<string, (isSaved: boolean) => void>();
  const server = {
    letters: "abc",
    downloads: 0,

    download: () => {
      server.downloads += 1;
      return server.letters;
    },

    removeWhenAnswered: async (letter: string) => {
      const { promise, resolve } = createDeferred<boolean>();
      answers.set(letter, resolve);

      const isSaved = await promise;
      if (!isSaved) throw new Error("Not saved");

      server.letters = server.letters.replace(letter, "");
    },

    answer: async (results: Result[]) => {
      await vi.waitFor(() =>
        results.forEach(([letter]) => expect(answers.has(letter)).toBe(true)),
      );
      results.forEach(([letter, isSaved]) => answers.get(letter)?.(isSaved));
    },
  };

  return server;
};

const hideLetter = (client: QueryClient, letter: string) => {
  [LETTER_LIST, SECOND_LETTER_LIST].forEach((queryKey) =>
    client.setQueryData<string>(queryKey, (letters) =>
      letters?.replace(letter, ""),
    ),
  );
  client.setQueryData(["letters", "removed", letter], true);
};

export const createLetters = () => {
  const queryClient = createTestQueryClient();
  const server = createLetterServer();
  const removeLetter = optimisticMutation({
    affectedKey: LETTERS,
    mutationFn: server.removeWhenAnswered,
    change: hideLetter,
  });

  new QueryObserver(queryClient, {
    queryKey: LETTER_LIST,
    initialData: server.letters,
    staleTime: Infinity,
    queryFn: server.download,
  }).subscribe(() => undefined);
  queryClient.setQueryData(UNCHANGED_LETTERS, "xyz");

  return {
    queryClient,
    server,
    shown: () => queryClient.getQueryData(LETTER_LIST),

    remove: (letter: string) => {
      new MutationObserver(queryClient, removeLetter)
        .mutate(letter)
        .catch(() => undefined);
    },

    answer: async (...results: Result[]) => {
      const answeredLetters: unknown[] = results.map(([letter]) => letter);

      await server.answer(results);
      await vi.waitFor(() =>
        expect(
          queryClient.isMutating({
            predicate: ({ state }) => answeredLetters.includes(state.variables),
          }),
        ).toBe(0),
      );
    },
  };
};
