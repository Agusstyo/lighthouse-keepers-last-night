// Seeded randomness (mulberry32). Every decorative choice in the scenes —
// rain streaks, window glow, star placement — draws from this stream so a
// given ?seed= always paints the identical frame.

export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A deterministic stream keyed by a string, so each scene decorates itself
 *  the same way no matter what was drawn before it. */
export function streamFor(seed, key) {
  let h = seed | 0;
  for (let i = 0; i < key.length; i += 1) h = Math.imul(h ^ key.charCodeAt(i), 2654435761);
  return createRandom(h);
}

/** Pick one entry from a list with a seeded stream (stable per seed+key). */
export function pickFor(seed, key, list) {
  const r = streamFor(seed, key);
  return list[Math.floor(r() * list.length) % list.length];
}
