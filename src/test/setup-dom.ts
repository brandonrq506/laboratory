/** Gives specs the browser features jsdom lacks, and unmounts the app after every test. */
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { mockAnimationsApi } from "jsdom-testing-mocks";

mockAnimationsApi();

class ResizeObserverMock implements ResizeObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

window.ResizeObserver = ResizeObserverMock;
window.scrollTo = vi.fn();
Element.prototype.scrollIntoView = vi.fn();

const unmountThenRestoreClockAndMocks = () => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
};

afterEach(unmountThenRestoreClockAndMocks);
