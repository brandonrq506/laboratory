/**
 * Keeps the phone's screen on. The browser drops the lock whenever the page is hidden, so it is
 * requested again each time the user returns. Every request is remembered, so a lock that arrives
 * after the user left is released too.
 */
let stopKeepingScreenOn = () => {};

const requestLock = () =>
  navigator.wakeLock?.request("screen").catch(() => undefined);

export const keepScreenOn = () => {
  const requests = [requestLock()];

  const keepScreenOnAfterReturn = () => {
    if (document.visibilityState === "visible") requests.push(requestLock());
  };
  document.addEventListener("visibilitychange", keepScreenOnAfterReturn);

  stopKeepingScreenOn = () => {
    document.removeEventListener("visibilitychange", keepScreenOnAfterReturn);
    requests.forEach(
      (request) => void request?.then((lock) => lock?.release()),
    );
  };
};

export const letScreenTurnOff = () => stopKeepingScreenOn();
