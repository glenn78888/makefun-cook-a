// A tiny seeded random number generator, so a game replays the same way every run: the orders it draws,
// the customers that wait and the tips they leave are all decided by one seed.
//
// mulberry32: a 32-bit state, four lines of arithmetic, good enough for a kitchen shuffle and cheap
// enough to call a few hundred times a shift.

/** A generator of floats in [0, 1) from a 32-bit seed. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A whole number in [0, n) from a generator. */
export function randInt(rng, n) {
  return Math.floor(rng() * n);
}

/** One item of a list, chosen by a generator. */
export function pick(rng, list) {
  return list[randInt(rng, list.length)];
}

/** A shuffled copy of a list (Fisher-Yates). */
export function shuffle(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = randInt(rng, i + 1);
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
