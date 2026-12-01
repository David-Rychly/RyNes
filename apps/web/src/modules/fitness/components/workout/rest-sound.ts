// A short double beep when a rest runs out. Phones only let a page play sound once a tap has started it, so
// `unlockSound` runs on every tick of a set.

const KEY = "fitness-rest-sound";
let context: AudioContext | null = null;

export function unlockSound() {
  try {
    context ??= new AudioContext();
    void context.resume();
  } catch {
    // No sound on this browser; the phone still buzzes.
  }
}

export function beep() {
  if (!context || !soundOn()) return;
  const start = context.currentTime;
  for (const offset of [0, 0.25]) {
    const tone = context.createOscillator();
    const gain = context.createGain();
    tone.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, start + offset);
    gain.gain.exponentialRampToValueAtTime(0.3, start + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + offset + 0.18);
    tone.connect(gain).connect(context.destination);
    tone.start(start + offset);
    tone.stop(start + offset + 0.2);
  }
}

/** Whether the beep is on, on this phone. On unless turned off. */
export function soundOn() {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundOn(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Can't remember it; it still applies until the page reloads.
  }
}
