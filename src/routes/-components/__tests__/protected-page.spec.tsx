import { HttpResponse, delay, http } from "msw";
import { screen, waitFor } from "@/test/test-utils";

import { apiRoutes } from "@/test/handlers/api-routes";
import { renderAppWithRealAuthAt } from "@/test/utils/render-app-with-real-auth-at";
import { resetInterceptors } from "@/libs/auth-interceptors";
import { server } from "@/test/server";
import { temporaryRenewalFailures } from "@/test/utils/temporary-renewal-failures";

const answerRenewalWith = (
  answer: () => Response | Promise<Response>,
  options?: { once: boolean },
) => server.use(http.post(apiRoutes.refreshSession, answer, options));

const acceptRenewal = () =>
  answerRenewalWith(() => HttpResponse.json({ access_token: "token" }));

const dropRenewal = () => answerRenewalWith(() => HttpResponse.error());

const rejectRenewal = (options?: { once: boolean }) => {
  const rejection = vi.fn(() =>
    HttpResponse.json({ error: "Invalid refresh token" }, { status: 401 }),
  );
  answerRenewalWith(rejection, options);

  return rejection;
};

const rejectNextCategoriesRequest = () =>
  server.use(
    http.get(
      apiRoutes.categories,
      () => HttpResponse.json({ error: "Unauthorized" }, { status: 401 }),
      { once: true },
    ),
  );

const findCategoriesPage = () =>
  screen.findByRole("heading", { name: "Category Settings" });

const hideConsoleErrorsAndWarnings = () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
};

beforeEach(() => {
  resetInterceptors();
});

describe("Opening a protected page", () => {
  it("shows the offline page without a connection, then the page once it is back", async () => {
    hideConsoleErrorsAndWarnings();
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    dropRenewal();
    const { router, user } = renderAppWithRealAuthAt("/settings/categories");

    await screen.findByRole("heading", { name: "You're offline" });
    expect(router.state.location.pathname).toBe("/settings/categories");

    acceptRenewal();
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(await findCategoriesPage()).toBeInTheDocument();
  });

  it.each(temporaryRenewalFailures)(
    "offers to try again when %s",
    async (_reason, failRenewal) => {
      hideConsoleErrorsAndWarnings();
      answerRenewalWith(failRenewal);
      renderAppWithRealAuthAt("/settings/categories");

      expect(
        await screen.findByRole("button", { name: "Try again" }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole("heading", { name: "Login" }),
      ).not.toBeInTheDocument();
    },
  );

  it("opens the login page after one rejected renewal", async () => {
    const rejection = rejectRenewal();
    const { router } = renderAppWithRealAuthAt("/settings/categories");

    await screen.findByRole("heading", { name: "Login" });
    expect(router.state.location.search).toEqual({
      redirect: "/settings/categories",
    });
    expect(rejection).toHaveBeenCalledOnce();
  });

  it("shows the spinner when trying to renew again takes long", async () => {
    let attempts = 0;
    answerRenewalWith(async () => {
      attempts++;
      if (attempts > 1) await delay("infinite");
      return HttpResponse.error();
    });
    renderAppWithRealAuthAt("/settings/categories");

    await waitFor(() => expect(attempts).toBe(2));

    expect(await screen.findByRole("status")).toBeInTheDocument();
  });
});

describe("Moving to another page when the access token expired", () => {
  const openAccountPage = async () => {
    acceptRenewal();
    const { user } = renderAppWithRealAuthAt("/settings/account");
    const categoriesTab = await screen.findByRole("link", {
      name: "Categories",
    });

    return { user, openCategories: () => user.click(categoriesTab) };
  };

  it("keeps the user signed in when the connection drops during the renewal", async () => {
    hideConsoleErrorsAndWarnings();
    const { user, openCategories } = await openAccountPage();
    rejectNextCategoriesRequest();
    dropRenewal();

    await openCategories();
    await screen.findByRole("heading", { name: "We couldn't connect" });

    acceptRenewal();
    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(await findCategoriesPage()).toBeInTheDocument();
  });

  it("asks to log in after a rejected session, even if another tab signed in since", async () => {
    const { openCategories } = await openAccountPage();
    rejectNextCategoriesRequest();
    rejectRenewal({ once: true });

    await openCategories();

    expect(
      await screen.findByRole("heading", { name: "Login" }),
    ).toBeInTheDocument();
  });
});
