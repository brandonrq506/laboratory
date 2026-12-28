import {
  type PropsWithChildren,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  endSession,
  isSessionRejected,
  refreshAccessToken,
  setAccessToken,
  setLogoutHandler,
} from "@/libs/auth-interceptors";
import type { AnyRouter } from "@tanstack/react-router";
import { AuthContext } from "./auth-context";
import { FullScreenLoading } from "@/components/core/loading/full-screen-loading";
import type { SessionStatus } from "./auth-context-type";
import { clearPreferencesFromLocalStorage } from "@/features/user-preferences/utils/local-storage";
import { flushSync } from "react-dom";
import { useQueryClient } from "@tanstack/react-query";
import { userPreferencesOptions } from "@/features/user-preferences/api/queries";

interface AuthProviderProps extends PropsWithChildren {
  router: Pick<AnyRouter, "clearCache" | "invalidate">;
}

export const AuthProvider = ({ children, router }: AuthProviderProps) => {
  const queryClient = useQueryClient();
  const [sessionStatus, setSessionStatus] = useState<SessionStatus>("unknown");
  const [isLoading, setIsLoading] = useState(true);
  const hasAttemptedRefresh = useRef(false);

  const login = useCallback(
    (accessToken: string) => {
      /* Drop the previous account's cached preferences before this one loads. */
      void queryClient.resetQueries(userPreferencesOptions());
      clearPreferencesFromLocalStorage();
      setAccessToken(accessToken);
      setSessionStatus("active");
    },
    [queryClient],
  );

  const logout = useCallback(async () => {
    if (sessionStatus === "ended") return;

    /*
      The cached blob is deliberately kept so the sign-in screen still paints the
      last theme before React loads. `login` clears it for the next account.
    */
    endSession();
    flushSync(() => setSessionStatus("ended"));

    await router.invalidate();

    router.clearCache();
    queryClient.getMutationCache().clear();
    await queryClient.resetQueries();
  }, [queryClient, router, sessionStatus]);

  const ensureSession = useCallback(async () => {
    if (sessionStatus !== "unknown") return sessionStatus === "active";

    try {
      await refreshAccessToken();
    } catch (error) {
      if (!isSessionRejected(error)) throw error;

      setSessionStatus("ended");
      return false;
    }

    setSessionStatus("active");
    return true;
  }, [sessionStatus]);

  useEffect(() => {
    setLogoutHandler(logout);
  }, [logout]);

  useEffect(() => {
    if (hasAttemptedRefresh.current) return;
    hasAttemptedRefresh.current = true;

    ensureSession()
      .catch((error: unknown) => {
        if (import.meta.env.DEV && import.meta.env.MODE !== "test") {
          console.error("Initial token refresh failed:", error);
        }
      })
      .finally(() => setIsLoading(false));
  }, [ensureSession]);

  if (isLoading) return <FullScreenLoading />;

  return (
    <AuthContext
      value={{
        isAuth: sessionStatus === "active",
        isLoading,
        login,
        logout,
        ensureSession,
      }}>
      {children}
    </AuthContext>
  );
};
