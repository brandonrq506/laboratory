/**
 * Temporary: tries the two parts of the Focus Screen that depend on the phone,
 * keeping the screen on and beeping long after the last tap.
 */
import { format } from "date-fns";
import { millisecondsInMinute } from "date-fns/constants";

import { beepTwice } from "./beep-twice";

const MINUTES_UNTIL_BEEPS = 2;

interface FocusTestEvent {
  id: number;
  time: string;
  message: string;
}

interface FocusTestState {
  startedAt: string | null;
  events: FocusTestEvent[];
}

let state: FocusTestState = { startedAt: null, events: [] };
let audio: AudioContext | null = null;
let screenLock: WakeLockSentinel | null = null;
let beepTimeout: ReturnType<typeof setTimeout> | undefined;

const listeners = new Set<() => void>();

const setState = (changes: Partial<FocusTestState>) => {
  state = { ...state, ...changes };
  listeners.forEach((notify) => notify());
};

const record = (message: string) =>
  setState({
    events: [
      {
        id: state.events.length,
        time: format(new Date(), "HH:mm:ss"),
        message,
      },
      ...state.events,
    ],
  });

const describeError = (error: unknown) =>
  error instanceof Error ? `${error.name}: ${error.message}` : String(error);

const keepScreenOn = async () => {
  if (!("wakeLock" in navigator)) {
    record("This browser can't keep the screen on");
    return;
  }

  try {
    const lock = await navigator.wakeLock.request("screen");

    if (state.startedAt === null) {
      await lock.release();
      return;
    }

    screenLock = lock;
    lock.addEventListener("release", () => record("Screen can turn off again"));
    record("Screen is being kept on");
  } catch (error) {
    record(`The phone refused to keep the screen on (${describeError(error)})`);
  }
};

const handleVisibilityChange = () => {
  if (document.visibilityState === "hidden") {
    record("You left the page");
    return;
  }

  record("You came back");
  void keepScreenOn();
};

export const beepNow = async () => {
  audio ??= new AudioContext();

  try {
    await beepTwice(audio);
    record("Beeped twice");
  } catch (error) {
    record(`The beeps failed (${describeError(error)})`);
  }
};

export const startFocusTest = () => {
  audio ??= new AudioContext();
  void audio.resume();

  setState({ startedAt: new Date().toISOString(), events: [] });
  document.addEventListener("visibilitychange", handleVisibilityChange);
  beepTimeout = setTimeout(
    () => void beepNow(),
    MINUTES_UNTIL_BEEPS * millisecondsInMinute,
  );
  void keepScreenOn();
};

export const stopFocusTest = () => {
  clearTimeout(beepTimeout);
  document.removeEventListener("visibilitychange", handleVisibilityChange);
  setState({ startedAt: null });

  void screenLock?.release();
  screenLock = null;
  void audio?.close();
  audio = null;
};

export const subscribeToFocusTest = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getFocusTestState = () => state;
