export type SessionStatus = "unknown" | "active" | "ended";

export type AuthContextType = {
  isAuth: boolean;
  login: (accessToken: string) => void;
  logout: () => Promise<void>;
  ensureSession: () => Promise<boolean>;
};
