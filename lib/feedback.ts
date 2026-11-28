// Sound effects and "haptic" buzzes. Sounds are synthesised in the browser
// (no audio files to download). Note: iPhones do not allow websites to trigger
// the vibration motor, so on iOS the "haptic feel" comes from the button
// animations instead. Android and some other devices do vibrate.

type Kind = "tap" | "correct" | "wrong" | "complete";

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, gain = 0.12) {
  const c = audio();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t0 = c.currentTime + start;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

const SOUNDS: Record<Kind, () => void> = {
  tap: () => tone(520, 0, 0.05, "triangle", 0.05),
  correct: () => {
    tone(660, 0, 0.12, "sine");
    tone(880, 0.09, 0.2, "sine");
  },
  wrong: () => {
    tone(220, 0, 0.18, "sawtooth", 0.06);
    tone(165, 0.1, 0.25, "sawtooth", 0.06);
  },
  complete: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, "triangle", 0.1));
  },
};

const BUZZ: Record<Kind, number | number[]> = {
  tap: 8,
  correct: 15,
  wrong: [30, 40, 30],
  complete: [20, 40, 20, 40, 60],
};

export interface FeedbackPrefs {
  sound: boolean;
  haptics: boolean;
}

export function feedback(kind: Kind, prefs: FeedbackPrefs) {
  try {
    if (prefs.sound) SOUNDS[kind]();
    if (prefs.haptics && typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(BUZZ[kind]);
    }
  } catch {
    /* never let a sound problem break a lesson */
  }
}
