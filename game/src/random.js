// Feathered Fugitive: a small seeded random source (mulberry32) so a run from
// a seed always plays the same way. The live game seeds from the clock; the
// screenshot scenes seed from the query string, so the same shot always looks
// the same. Every spawn and every wobble in the game draws from this one source.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random float in [min, max). */
export function range(rng, min, max) {
  return min + rng() * (max - min);
}

/** One of the entries of `list`, picked by `rng`. */
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length) % list.length];
}
