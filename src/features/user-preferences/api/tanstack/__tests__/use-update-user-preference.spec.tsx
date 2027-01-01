import { HttpResponse, http } from "msw";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import {
  savedThemePreference,
  userPreferences,
} from "@/test/store/user-preferences";
import type { ReactNode } from "react";
import { USER_PREFERENCE_KEY } from "../../../types/user-preference";
import { apiRoutes } from "@/test/handlers/api-routes";
import { createDeferred } from "@/test/utils/create-deferred";
import { server } from "@/test/server";
import { setPreferenceValue } from "../../../utils/update-preference-list";
import { useUpdateUserPreference } from "../use-update-user-preference";
import { useUserPreference } from "../../../hooks/use-user-preference";
import { userPreferencesOptions } from "../../queries";

const preferencesKey = userPreferencesOptions().queryKey;

const buildQueryClient = () =>
  new QueryClient({ defaultOptions: { queries: { retry: false } } });

const makeWrapper =
  (queryClient: QueryClient) =>
  ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

const valueOf = (queryClient: QueryClient, key: string) =>
  queryClient.getQueryData(preferencesKey)?.find((pref) => pref.key === key)
    ?.value;

describe("useUpdateUserPreference", () => {
  it("rolls back only the failed preference, keeping a concurrent save", async () => {
    server.use(
      http.patch(`${apiRoutes.userPreferences}/theme`, () =>
        HttpResponse.json(null, { status: 500 }),
      ),
      http.patch(`${apiRoutes.userPreferences}/show_remaining_time`, () =>
        HttpResponse.json({ ...savedThemePreference, value: "true" }),
      ),
    );
    const queryClient = buildQueryClient();
    queryClient.setQueryData(preferencesKey, userPreferences);

    const { result } = renderHook(() => useUpdateUserPreference(), {
      wrapper: makeWrapper(queryClient),
    });

    const failing = result.current
      .mutateAsync({ key: USER_PREFERENCE_KEY.THEME, value: "dark" })
      .catch(() => undefined);
    const succeeding = result.current.mutateAsync({
      key: USER_PREFERENCE_KEY.SHOW_REMAINING_TIME,
      value: "true",
    });

    await Promise.all([failing, succeeding]);

    await waitFor(() => {
      expect(valueOf(queryClient, USER_PREFERENCE_KEY.THEME)).toBe("light");
    });
    expect(valueOf(queryClient, USER_PREFERENCE_KEY.SHOW_REMAINING_TIME)).toBe(
      "true",
    );
  });

  it.each([
    { outcome: "is saved", status: 200, downloads: 0 },
    { outcome: "can't be saved", status: 500, downloads: 1 },
  ])(
    "downloads the preferences $downloads times when one $outcome",
    async ({ status, downloads }) => {
      const download = vi.fn(() => HttpResponse.json(userPreferences));
      server.use(
        http.get(apiRoutes.userPreferences, download),
        http.patch(apiRoutes.userPreference, () =>
          HttpResponse.json(savedThemePreference, { status }),
        ),
      );
      const queryClient = buildQueryClient();
      queryClient.setQueryData(preferencesKey, userPreferences);
      const { result } = renderHook(
        () => {
          useUserPreference(USER_PREFERENCE_KEY.THEME);
          return useUpdateUserPreference();
        },
        { wrapper: makeWrapper(queryClient) },
      );

      await result.current
        .mutateAsync({ key: USER_PREFERENCE_KEY.THEME, value: "dark" })
        .catch(() => undefined);

      expect(download).toHaveBeenCalledTimes(downloads);
    },
  );

  it("ends on the saved value when an earlier save of it fails", async () => {
    const failedSave = createDeferred<void>();
    const latestSave = createDeferred<void>();
    server.use(
      http.get(apiRoutes.userPreferences, () =>
        HttpResponse.json(
          setPreferenceValue(
            userPreferences,
            USER_PREFERENCE_KEY.THEME,
            "system",
          ),
        ),
      ),
      http.patch<never, { value: string }>(
        apiRoutes.userPreference,
        async ({ request }) => {
          const { value } = await request.json();
          const isLatest = value === "system";
          await (isLatest ? latestSave : failedSave).promise;
          return HttpResponse.json(savedThemePreference, {
            status: isLatest ? 200 : 500,
          });
        },
      ),
    );
    const queryClient = buildQueryClient();
    queryClient.setQueryData(preferencesKey, userPreferences);
    const { result } = renderHook(
      () => {
        useUserPreference(USER_PREFERENCE_KEY.THEME);
        return useUpdateUserPreference();
      },
      { wrapper: makeWrapper(queryClient) },
    );

    const failing = result.current
      .mutateAsync({ key: USER_PREFERENCE_KEY.THEME, value: "dark" })
      .catch(() => undefined);
    const latest = result.current.mutateAsync({
      key: USER_PREFERENCE_KEY.THEME,
      value: "system",
    });
    failedSave.resolve();
    await failing;
    latestSave.resolve();
    await latest;

    expect(valueOf(queryClient, USER_PREFERENCE_KEY.THEME)).toBe("system");
  });

  it("drops a preference that did not exist before a failed save", async () => {
    server.use(
      http.patch(`${apiRoutes.userPreferences}/theme`, () =>
        HttpResponse.json(null, { status: 500 }),
      ),
    );
    const withoutTheme = userPreferences.filter(
      (pref) => pref.key !== USER_PREFERENCE_KEY.THEME,
    );
    const queryClient = buildQueryClient();
    queryClient.setQueryData(preferencesKey, withoutTheme);

    const { result } = renderHook(() => useUpdateUserPreference(), {
      wrapper: makeWrapper(queryClient),
    });

    await result.current
      .mutateAsync({ key: USER_PREFERENCE_KEY.THEME, value: "dark" })
      .catch(() => undefined);

    await waitFor(() => {
      expect(valueOf(queryClient, USER_PREFERENCE_KEY.THEME)).toBeUndefined();
    });
  });
});
