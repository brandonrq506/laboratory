import { HttpResponse, http } from "msw";
import {
  darkUserPreferences,
  userPreferences,
} from "@/test/store/user-preferences";
import { screen, waitFor } from "@/test/test-utils";

import { apiRoutes } from "@/test/handlers/api-routes";
import { mockUserPreferencesResponse } from "@/test/handlers/user-preference";
import { renderAppWithRealAuthAt } from "@/test/utils/render-app-with-real-auth-at";
import { savePreferencesToLocalStorage } from "@/features/user-preferences/utils/local-storage";
import { server } from "@/test/server";

vi.mock("@/libs/tanstack-devtools", () => ({
  TanStackDevtoolsWrapper: () => null,
}));

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

describe("Login page", () => {
  it("lets a dialog opened by signing in close for good", async () => {
    server.use(
      http.post(apiRoutes.session, () =>
        HttpResponse.json({ access_token: "token" }, { status: 201 }),
      ),
    );
    const { router, user } = renderAppWithRealAuthAt("/timer/new");

    await user.type(await screen.findByLabelText("Email"), "user@example.com");
    await user.type(screen.getByLabelText("Password"), "password");
    await user.click(screen.getByRole("button", { name: "Sign In" }));
    await screen.findByRole("dialog");
    await user.keyboard("{Escape}");

    await waitFor(() => expect(router.state.location.pathname).toBe("/timer"));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("keeps the last theme until another account signs in", async () => {
    savePreferencesToLocalStorage(darkUserPreferences);
    server.use(
      http.get(apiRoutes.userPreferences, () =>
        mockUserPreferencesResponse(darkUserPreferences),
      ),
      http.post(
        apiRoutes.refreshSession,
        () => HttpResponse.json({ access_token: "first" }),
        { once: true },
      ),
      http.post(apiRoutes.session, () =>
        HttpResponse.json({ access_token: "second" }, { status: 201 }),
      ),
    );
    const { user } = renderAppWithRealAuthAt("/settings/account");
    const [logoutButton] = await screen.findAllByRole("button", {
      name: "Logout Button",
    });

    await user.click(logoutButton);
    await user.type(await screen.findByLabelText("Email"), "user@example.com");
    expect(document.documentElement).toHaveClass("dark");

    server.use(
      http.get(apiRoutes.userPreferences, () =>
        mockUserPreferencesResponse(userPreferences),
      ),
    );
    await user.type(screen.getByLabelText("Password"), "password");
    await user.click(screen.getByRole("button", { name: "Sign In" }));

    await waitFor(() =>
      expect(document.documentElement).not.toHaveClass("dark"),
    );
  });
});
