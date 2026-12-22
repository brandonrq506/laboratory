import type { AuthContextType } from "./auth-context-type";
import { createContext } from "react";

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);
