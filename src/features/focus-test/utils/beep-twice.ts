const TONE_FREQUENCY = 880;
const TONE_SECONDS = 0.17;
const SECONDS_BETWEEN_TONES = 0.28;
const FADE_IN_SECONDS = 0.02;
const SILENT_GAIN = 0.0001;
const AUDIBLE_GAIN = 0.35;

const playTone = (audio: AudioContext, startsAt: number) => {
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  const endsAt = startsAt + TONE_SECONDS;

  oscillator.frequency.value = TONE_FREQUENCY;
  gain.gain.setValueAtTime(SILENT_GAIN, startsAt);
  gain.gain.exponentialRampToValueAtTime(
    AUDIBLE_GAIN,
    startsAt + FADE_IN_SECONDS,
  );
  gain.gain.exponentialRampToValueAtTime(SILENT_GAIN, endsAt);

  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(startsAt);
  oscillator.stop(endsAt);
};

export const beepTwice = async (audio: AudioContext) => {
  await audio.resume();

  playTone(audio, audio.currentTime);
  playTone(audio, audio.currentTime + SECONDS_BETWEEN_TONES);
};
