// The week: seven days, four dayparts each, a creel that fills and a
// ledger that remembers. Coins buy gear; gear changes the next cast.
import { gearStats, GEAR } from './spots.js';

export const DAYS_IN_WEEK = 7;
export const CASTS_PER_DAYPART = 4;

export function newGame(seed) {
  return {
    seed, day: 1, daypart: 0, castsLeft: CASTS_PER_DAYPART,
    spot: 4, band: 1, coins: 12, owned: [],
    creel: [],          // today's kept fish { name, kg, coins, stars }
    ledger: [],         // finished days { day, fish, kg, coins }
    totalCaught: 0, bestKg: 0, bestName: '',
    screen: 'spots',    // spots | fish | ledger | end
    message: 'Pick a spot. The tide writes the ledger.',
  };
}

export function statsOf(game) {
  return gearStats(game.owned);
}

export function keepCatch(game, species, kg, coins, stars) {
  game.totalCaught += 1;
  if (kg > game.bestKg) { game.bestKg = kg; game.bestName = species.name; }
  if (game.creel.length >= statsOf(game).creelSize) {
    return 'released'; // creel full: counted, admired, let go
  }
  game.creel.push({ name: species.name, kg, coins, stars });
  return 'kept';
}

// One cast spent; returns 'daypart' | 'ledger' | null when time moves.
export function spendCast(game) {
  game.castsLeft -= 1;
  if (game.castsLeft > 0) return null;
  if (game.daypart < 3) {
    game.daypart += 1;
    game.castsLeft = CASTS_PER_DAYPART;
    return 'daypart';
  }
  return 'ledger';
}

export function closeDay(game) {
  const kg = game.creel.reduce((sum, f) => sum + f.kg, 0);
  const coins = game.creel.reduce((sum, f) => sum + f.coins, 0);
  game.ledger.push({ day: game.day, fish: game.creel.length,
    kg: Math.round(kg * 10) / 10, coins });
  game.coins += coins;
  return { kg, coins };
}

export function buyGear(game, gearId) {
  const item = GEAR.find((g) => g.id === gearId);
  if (!item || game.owned.includes(gearId) || game.coins < item.cost) return false;
  game.coins -= item.cost;
  game.owned.push(gearId);
  return true;
}

export function nextDay(game) {
  if (game.day >= DAYS_IN_WEEK) { game.screen = 'end'; return 'end'; }
  game.day += 1;
  game.daypart = 0;
  game.castsLeft = CASTS_PER_DAYPART;
  game.creel = [];
  game.screen = 'spots';
  return 'spots';
}

export function weekTotals(game) {
  return {
    fish: game.ledger.reduce((n, d) => n + d.fish, 0),
    kg: Math.round(game.ledger.reduce((n, d) => n + d.kg, 0) * 10) / 10,
    coins: game.ledger.reduce((n, d) => n + d.coins, 0),
  };
}
