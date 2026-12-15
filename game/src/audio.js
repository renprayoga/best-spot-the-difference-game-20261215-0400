// audio.js — synthesized WebAudio sounds for The Tidepool Post Office.
// No audio files: every chime, thud and fanfare is a few oscillators.
// The context is created lazily on the first user gesture, as browsers ask.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "sine", gain = 0.16, slideTo = null) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playFind(combo = 1) {
  // A bright two-note chime that climbs with the combo streak.
  const base = 660 * Math.pow(1.059, Math.min(combo - 1, 8));
  tone(base, 0, 0.22, "sine", 0.18);
  tone(base * 1.5, 0.07, 0.3, "sine", 0.16);
  tone(base * 2, 0.14, 0.34, "triangle", 0.1);
}

export function playMiss() {
  tone(196, 0, 0.24, "triangle", 0.16, 147);
}

export function playHint() {
  tone(880, 0, 0.18, "sine", 0.1, 1175);
  tone(1175, 0.12, 0.22, "sine", 0.08);
}

export function playTick() {
  tone(1046, 0, 0.07, "square", 0.045);
}

export function playSceneClear() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.42, "triangle", 0.15));
  tone(1318, 0.46, 0.6, "sine", 0.12);
}

export function playGameOver() {
  [392, 349, 311, 262].forEach((f, i) => tone(f, i * 0.16, 0.4, "triangle", 0.14));
}

export function playClick() {
  tone(740, 0, 0.08, "triangle", 0.08);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
