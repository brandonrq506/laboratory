import {
  getFocusTestState,
  subscribeToFocusTest,
} from "../utils/focus-test-store";
import { useSyncExternalStore } from "react";

export const useFocusTest = () =>
  useSyncExternalStore(subscribeToFocusTest, getFocusTestState);
