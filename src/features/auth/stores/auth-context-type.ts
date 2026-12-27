export type SessionStatus = "unknown" | "active" | "ended";

export type AuthContextType = {
  isAuth: boolean;
  isLoading: boolean;
  login: (accessToken: string) => void;
  logout: () => Promise<void>;
  ensureSession: () => Promise<boolean>;
};
