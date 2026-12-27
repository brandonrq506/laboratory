import { HttpResponse, http } from "msw";
import {
  endSession,
  refreshAccessToken,
  resetInterceptors,
  setAccessToken,
  setLogoutHandler,
} from "@/libs/auth-interceptors";
import { apiRoutes } from "@/test/handlers/api-routes";
import { apiV1 } from "@/libs/axios";
import { createDeferred } from "@/test/utils/create-deferred";
import { server } from "@/test/server";

const unauthorized = () => HttpResponse.json(null, { status: 401 });

const answerLate = (answer: () => Response) => {
  const { promise, resolve } = createDeferred<void>();
  const handler = vi.fn(async () => {
    await promise;
    return answer();
  });

  return { handler, resolve };
};

const logInAsNextAccount = () => {
  endSession();
  setAccessToken("next-account");
};

const letLateAnswersArrive = async () => {
  server.use(http.get(apiRoutes.protected, () => HttpResponse.json(null)));
  await apiV1.get("/protected");
  await apiV1.get("/protected");
};

beforeEach(() => {
  resetInterceptors();
  setAccessToken("previous-account");
});

describe("auth-interceptors — requests from an ended session", () => {
  it.each([
    ["succeeds", () => HttpResponse.json({ data: "ok" })],
    ["fails", () => HttpResponse.json(null, { status: 500 })],
    ["is rejected", unauthorized],
  ])("ignores a request that %s after the session ended", async (_, answer) => {
    const late = answerLate(answer);
    const onSettled = vi.fn();
    server.use(http.post(apiRoutes.protected, late.handler));
    void apiV1.post("/protected").then(onSettled, onSettled);
    await vi.waitFor(() => expect(late.handler).toHaveBeenCalledOnce());

    logInAsNextAccount();
    late.resolve();
    await letLateAnswersArrive();

    expect(onSettled).not.toHaveBeenCalled();
    expect(late.handler).toHaveBeenCalledOnce();
  });

  it("keeps the next account signed in when the previous one's renewal is rejected", async () => {
    const late = answerLate(unauthorized);
    const logoutSpy = vi.fn();
    setLogoutHandler(logoutSpy);
    server.use(
      http.get(apiRoutes.protected, unauthorized),
      http.post(apiRoutes.refreshSession, late.handler),
    );
    void apiV1.get("/protected").catch(() => {});
    await vi.waitFor(() => expect(late.handler).toHaveBeenCalledOnce());

    logInAsNextAccount();
    late.resolve();
    await letLateAnswersArrive();

    expect(logoutSpy).not.toHaveBeenCalled();
  });

  it("renews the next account's session while the previous one's renewal is pending", async () => {
    const late = answerLate(() =>
      HttpResponse.json({ access_token: "previous-account-renewed" }),
    );
    server.use(http.post(apiRoutes.refreshSession, late.handler));
    void refreshAccessToken();
    await vi.waitFor(() => expect(late.handler).toHaveBeenCalledOnce());

    logInAsNextAccount();
    server.use(
      http.post(apiRoutes.refreshSession, () =>
        HttpResponse.json({ access_token: "next-account-renewed" }),
      ),
    );

    await expect(refreshAccessToken()).resolves.toBe("next-account-renewed");
    late.resolve();
  });
});
