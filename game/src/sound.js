// Sound: tiny WebAudio blips for laying a brick, cracking, and finishing.
// Everything is guarded — if audio is unavailable the game stays silent.

let context = null;

function ensureContext() {
  try {
    if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
    if (context.state === 'suspended') context.resume();
    return context;
  } catch {
    return null;
  }
}

function tone(freq, seconds, type, gainValue, delay = 0) {
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds);
}

/** A warm wooden knock when a brick lands; brighter on a perfect keystone. */
export function playBrick(perfect) {
  tone(perfect ? 660 : 440, 0.12, 'triangle', 0.12);
  if (perfect) tone(990, 0.18, 'sine', 0.1, 0.06);
}

/** A low crack when a word fails. */
export function playCrack() {
  tone(140, 0.2, 'sawtooth', 0.08);
  tone(90, 0.26, 'square', 0.05, 0.05);
}

/** A small fanfare at the end of a round. */
export function playFanfare() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, i * 0.09));
}
