import { use } from "react";

import { AuthContext } from "./auth-context";
import type { AuthContextType } from "./auth-context-type";

export const useAuth = (): AuthContextType => {
  const context = use(AuthContext);
  if (!context) throw new Error("Need a UserProvider");

  return context;
};
