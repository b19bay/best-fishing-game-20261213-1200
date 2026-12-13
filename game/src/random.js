// Seeded randomness: one small generator so a day can be replayed and the
// screenshot staging lands on the same fish every time.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(rng, lo, hi) {
  return lo + rng() * (hi - lo);
}

export function pickWeighted(rng, rows, weightOf) {
  let total = 0;
  for (const row of rows) total += weightOf(row);
  let roll = rng() * total;
  for (const row of rows) {
    roll -= weightOf(row);
    if (roll <= 0) return row;
  }
  return rows[rows.length - 1];
}
