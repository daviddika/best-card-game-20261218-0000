// Seeded randomness: every shuffle, draft and enemy pattern in Ember & Tide flows through one
// mulberry32 stream, so a seed always replays the same campaign (and screenshots are stable).
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export function pick(rng, list) { return list[Math.floor(rng() * list.length)]; }
export function sample(rng, list, n) { return shuffle(rng, list).slice(0, n); }
export function range(rng, lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }
