// The fight: a fish on the line is read, not mashed. Hold to gain line and
// tension climbs; the fish surges in runs you must release through, or the
// line snaps. Give it slack too long and the hook falls out. Pure logic,
// no DOM, so the whole loop can be simulated headlessly.
import { range } from './random.js';

export function createFight(species, kg, stats, rng) {
  const heft = 0.7 + Math.min(1.6, kg / 4);
  return {
    species, kg,
    distance: 34 + kg * 3,          // metres of line out
    tension: 18,
    stamina: species.stamina * heft,
    mood: 'rest',                   // rest | run | surge
    moodLeft: range(rng, 0.7, 1.4),
    slackLeft: 2.6,                 // seconds of slack before escape
    stats, rng,
    over: null,                     // 'landed' | 'snapped' | 'escaped'
    jump: 0,                        // 0..1 leap animation when close
  };
}

function nextMood(f) {
  const tired = f.stamina <= 0;
  const roll = f.rng();
  if (tired) f.mood = roll < 0.75 ? 'rest' : 'run';
  else if (roll < 0.38) f.mood = 'run';
  else if (roll < 0.52) f.mood = 'surge';
  else f.mood = 'rest';
  f.moodLeft = f.mood === 'surge' ? range(f.rng, 0.5, 0.9)
    : f.mood === 'run' ? range(f.rng, 0.8, 1.6)
    : range(f.rng, 0.9, 1.8);
}

// Advance one step. holding = the player is reeling. Returns event names.
export function stepFight(f, holding, dt) {
  if (f.over) return [];
  const events = [];
  const s = f.species.strength;
  f.moodLeft -= dt;
  if (f.moodLeft <= 0) { nextMood(f); events.push('mood:' + f.mood); }

  const pull = f.mood === 'surge' ? 34 * s : f.mood === 'run' ? 19 * s : 5 * s;
  if (holding) {
    const gain = 7.5 * f.stats.reelRate * (f.mood === 'rest' ? 1 : 0.45);
    f.distance -= gain * dt;
    f.tension += (pull + 16) * dt;
    f.stamina -= dt * (f.mood === 'rest' ? 1.5 : 0.8);
    f.slackLeft = 2.6;
  } else {
    f.distance += (f.mood === 'rest' ? 0.6 : 3.4 * s) * dt;
    f.tension -= 34 * dt;
    f.stamina -= dt * 0.35;
    if (f.tension < 9) {
      f.slackLeft -= dt;
      if (f.slackLeft <= 0) { f.over = 'escaped'; events.push('escaped'); }
    } else {
      f.slackLeft = 2.6;
    }
  }
  f.tension = Math.max(0, f.tension);
  f.distance = Math.max(0, f.distance);
  if (f.tension >= f.stats.tensionCap) { f.over = 'snapped'; events.push('snapped'); }
  if (f.distance <= 0.4) { f.over = 'landed'; events.push('landed'); }
  f.jump = f.distance < 13 && f.mood !== 'rest'
    ? Math.min(1, f.jump + dt * 2.2) : Math.max(0, f.jump - dt * 2.2);
  return events;
}

// A patient reader: reel while the fish rests, release through its runs,
// keep a little tension so the hook stays seated.
export function readTheFish(f) {
  if (f.mood === 'surge') return false;
  if (f.tension > f.stats.tensionCap * 0.72) return false;
  if (f.mood === 'run') return f.tension < f.stats.tensionCap * 0.4;
  return true;
}
