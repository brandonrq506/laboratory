import { HttpResponse, http } from "msw";
import {
  resetInterceptors,
  setAccessToken,
  setLogoutHandler,
} from "@/libs/auth-interceptors";
import { apiRoutes } from "@/test/handlers/api-routes";
import { apiV1 } from "@/libs/axios";
import { server } from "@/test/server";
import { temporaryRenewalFailures } from "@/test/utils/temporary-renewal-failures";

beforeEach(() => {
  resetInterceptors();
});

describe("auth-interceptors — failed renewal", () => {
  it.each(temporaryRenewalFailures)(
    "keeps the session when %s, and the next request renews it",
    async (_reason, failRenewal) => {
      const logoutSpy = vi.fn();
      setLogoutHandler(logoutSpy);
      setAccessToken("expired-token");
      server.use(
        http.get(apiRoutes.protected, ({ request }) =>
          request.headers.get("Authorization") === "Bearer renewed-token"
            ? HttpResponse.json({ data: "ok" })
            : HttpResponse.json(null, { status: 401 }),
        ),
        http.post(apiRoutes.refreshSession, failRenewal),
      );

      await expect(apiV1.get("/protected")).rejects.toThrow();
      expect(logoutSpy).not.toHaveBeenCalled();

      server.use(
        http.post(apiRoutes.refreshSession, () =>
          HttpResponse.json({ access_token: "renewed-token" }),
        ),
      );

      const res = await apiV1.get("/protected");

      expect(res.data).toEqual({ data: "ok" });
      expect(logoutSpy).not.toHaveBeenCalled();
    },
  );
});
