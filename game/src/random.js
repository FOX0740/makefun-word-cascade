// A small seeded random generator (mulberry32) so the screenshot scenes and the
// autopilot replay exactly the same game every time they run with the same seed.

/** Make a generator from any integer seed. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one item from `items` using `rand`, a function returning [0, 1). */
export function pick(rand, items) {
  return items[Math.floor(rand() * items.length)];
}
