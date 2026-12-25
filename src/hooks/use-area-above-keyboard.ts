import { useKeyboardVisible } from "./use-keyboard-visible";
import { useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  const viewport = window.visualViewport;
  viewport?.addEventListener("resize", onChange);
  viewport?.addEventListener("scroll", onChange);

  return () => {
    viewport?.removeEventListener("resize", onChange);
    viewport?.removeEventListener("scroll", onChange);
  };
};

const getHeight = () => window.visualViewport?.height ?? 0;
const getTop = () => window.visualViewport?.offsetTop ?? 0;

/**
 * The part of the screen an open on-screen keyboard leaves visible, or undefined while it is closed.
 * iPhones keep fixed elements the size of the whole screen, so the keyboard covers their bottom.
 */
export const useAreaAboveKeyboard = () => {
  const isKeyboardVisible = useKeyboardVisible();
  const height = useSyncExternalStore(subscribe, getHeight);
  const top = useSyncExternalStore(subscribe, getTop);

  return isKeyboardVisible ? { height, top } : undefined;
};
