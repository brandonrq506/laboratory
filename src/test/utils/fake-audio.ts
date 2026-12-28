export const playTone = vi.fn();
export const closeAudio = vi.fn(() => Promise.resolve());

export class FakeAudioContext {
  state = "running";
  currentTime = 0;
  destination = {};
  resume = () => Promise.resolve();
  close = closeAudio;
  createGain = () => ({
    connect: () => {},
    gain: { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} },
  });
  createOscillator = () => ({
    connect: (node: unknown) => node,
    frequency: {},
    start: playTone,
    stop: () => {},
  });
}
