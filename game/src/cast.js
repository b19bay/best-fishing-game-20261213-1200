// Casting and the bite: power sets how far the bait lands, the chosen
// depth band and the hour decide which species can find it, and the hook
// must be set inside the dip. Pure logic, no DOM.
import { SPECIES, speciesAt } from './species.js';
import { pickWeighted, range } from './random.js';

export function castDistance(power, stats) {
  return (14 + power * 46) * stats.castReach; // metres from the dock
}

// Roll what bites. Returns { species, kg, wait } or null when the band is
// empty at this spot and hour (the water tells you to move).
export function rollBite(spotIndex, daypart, band, stats, rng) {
  // The chosen band bites first; neighbours stray in at a third of their
  // rate, so a wrong depth is quieter, never quite dead.
  const pool = speciesAt(spotIndex, daypart, band).map((s) => ({ s, w: 1 }));
  for (const s of SPECIES) {
    if (Math.abs(s.band - band) === 1 && s.spots.includes(spotIndex)
      && s.hours.includes(daypart)) pool.push({ s, w: 0.34 });
  }
  if (!pool.length) return null;
  const { s: species } = pickWeighted(rng, pool, (row) =>
    (row.s.rarity <= 2 ? row.s.rarity * stats.rareBoost : row.s.rarity) * row.w);
  const kg = Math.round(range(rng, species.kg[0], species.kg[1]) * 100) / 100;
  let wait = range(rng, 1.6, 4.2);
  if (daypart === 3) wait /= stats.nightSpeed;
  return { species, kg, wait };
}

export function catchValue(species, kg) {
  return Math.max(1, Math.round(kg * species.coinsPerKg * 0.55));
}

export function starsFor(kg, species) {
  const span = species.kg[1] - species.kg[0];
  const frac = span > 0 ? (kg - species.kg[0]) / span : 0;
  return frac > 0.85 ? 3 : frac > 0.55 ? 2 : 1;
}
