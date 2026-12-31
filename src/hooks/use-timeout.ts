import { useCallback, useEffect, useRef } from "react";

const DEFAULT_TIMEOUT = 1000;

export const useTimeout = (callback: () => void) => {
  const latestCbRef = useRef(callback);
  const idRef = useRef<ReturnType<typeof setTimeout>>(null);

  useEffect(() => {
    latestCbRef.current = callback;
  }, [callback]);

  const clear = useCallback(() => {
    if (idRef.current !== null) {
      clearTimeout(idRef.current);
      idRef.current = null;
    }
  }, []);

  const start = useCallback((milliseconds = DEFAULT_TIMEOUT) => {
    if (milliseconds < 0 || !Number.isFinite(milliseconds)) return;

    if (idRef.current !== null) {
      clearTimeout(idRef.current);
    }

    idRef.current = setTimeout(() => {
      idRef.current = null;
      latestCbRef.current();
    }, milliseconds);
  }, []);

  useEffect(() => clear, [clear]);

  return { start, clear };
};
