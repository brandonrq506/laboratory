/**
 * The sound of the Focus Screen. Browsers only allow sound after a tap, so it is prepared on each
 * one, and stays silent if there was none since the page loaded. It is also prepared when the user
 * returns, because some phones stop it while the page is hidden.
 */
declare global {
  interface Navigator {
    audioSession?: { type: string };
  }
}

const TONE_FREQUENCY = 880;
const TONE_SECONDS = 0.17;
const SECONDS_BETWEEN_TONES = 0.28;
const FADE_IN_SECONDS = 0.02;
const SILENT_GAIN = 0.0001;
const AUDIBLE_GAIN = 0.35;
const NEVER_PAUSES_MUSIC = "transient";

let audio: AudioContext | null = null;

export const prepareSound = () => {
  if (!("AudioContext" in window)) return;
  if (navigator.audioSession) navigator.audioSession.type = NEVER_PAUSES_MUSIC;

  audio ??= new AudioContext();
  void audio.resume();
  document.addEventListener("visibilitychange", prepareSound);
};

export const closeSound = () => {
  document.removeEventListener("visibilitychange", prepareSound);
  void audio?.close();
  audio = null;
};

const playTone = (context: AudioContext, startsAt: number) => {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const endsAt = startsAt + TONE_SECONDS;

  oscillator.frequency.value = TONE_FREQUENCY;
  gain.gain.setValueAtTime(SILENT_GAIN, startsAt);
  gain.gain.exponentialRampToValueAtTime(
    AUDIBLE_GAIN,
    startsAt + FADE_IN_SECONDS,
  );
  gain.gain.exponentialRampToValueAtTime(SILENT_GAIN, endsAt);

  oscillator.connect(gain).connect(context.destination);
  oscillator.start(startsAt);
  oscillator.stop(endsAt);
};

export const beepTwice = () => {
  if (audio?.state !== "running") return;

  playTone(audio, audio.currentTime);
  playTone(audio, audio.currentTime + SECONDS_BETWEEN_TONES);
};
