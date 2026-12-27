import { HttpResponse, http } from "msw";
import { screen, waitFor } from "@/test/test-utils";

import { apiRoutes } from "@/test/handlers/api-routes";
import { renderAppWithRealAuthAt } from "@/test/utils/render-app-with-real-auth-at";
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
});
