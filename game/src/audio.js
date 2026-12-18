// Tiny WebAudio synth: card snaps, hits, resonance chimes and victory arpeggios, generated
// live so the game ships no audio files. Starts only after a user gesture.
let ctx = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
export function unlockAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), now = ctx.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, now);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), now + dur);
  g.gain.setValueAtTime(gain, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
  o.connect(g).connect(ctx.destination); o.start(now); o.stop(now + dur);
}
export const sfx = {
  play() { tone(520, 0.09, 'triangle', 0.1, 260); },
  hit() { tone(160, 0.16, 'sawtooth', 0.1, -90); },
  block() { tone(300, 0.12, 'square', 0.05, -60); },
  hurt() { tone(110, 0.25, 'sawtooth', 0.12, -50); },
  resonance() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'sine', 0.11), i * 70)); },
  win() { [392, 523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.45, 'triangle', 0.12), i * 110)); },
  lose() { [330, 262, 196, 131].forEach((f, i) => setTimeout(() => tone(f, 0.5, 'triangle', 0.11), i * 160)); },
  coin() { tone(1180, 0.08, 'square', 0.05); setTimeout(() => tone(1560, 0.14, 'square', 0.05), 60); },
  turn() { tone(440, 0.08, 'sine', 0.07, 120); },
};
