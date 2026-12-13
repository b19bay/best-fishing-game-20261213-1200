// SLACKWATER — hold to gain, release on the run or the line snaps.
// 18 species x 4 depth bands, 5 spots, 4 dayparts, 9 gear upgrades,
// a 7-day ledger. This file runs the loop and the screens; the rules
// live in cast.js, fight.js and state.js, the painting in render-*.js.
import { mulberry32 } from './random.js';
import { SPECIES, DEPTH_BANDS } from './species.js';
import { SPOTS, DAYPARTS, GEAR } from './spots.js';
import { castDistance, rollBite, catchValue, starsFor } from './cast.js';
import { createFight, stepFight } from './fight.js';
import {
  newGame, statsOf, keepCatch, spendCast, closeDay, buyGear, nextDay, weekTotals,
} from './state.js';
import { drawSkyAndWater, drawShoreAndAngler, SURFACE_Y, PANEL_X } from './render-water.js';
import { drawFish } from './render-fish.js';
import { drawLedgerPanel, drawTensionGauge, drawButton, drawCatchCard, panelText } from './render-hud.js';
import { sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('water');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let rng = mulberry32(shot ? 20261213 : (Date.now() % 2147483647));
let game = newGame(1);
let phase = 'ready'; // ready|charging|flying|waiting|bite|fight|card|note
let power = 0, bobber = null, bite = null, fight = null, card = null;
let note = '', noteLeft = 0, holding = false, buttons = [], particles = [];
let clock = 0, reelClick = 0;

function say(text, seconds = 2.2) { note = text; noteLeft = seconds; }

function splash(x, y, n = 16, spread = 130) {
  for (let i = 0; i < n; i++) {
    particles.push({ x, y, vx: (rng() - 0.5) * spread, vy: -60 - rng() * 150, life: 0.7 });
  }
}

function startCast() {
  const stats = statsOf(game);
  if (game.band === 3 && !stats.deepBand) {
    say('The borrowed rod cannot reach the deep band. Buy the split-cane.');
    return;
  }
  phase = 'charging'; power = 0;
}

function releaseCast() {
  const stats = statsOf(game);
  const metres = castDistance(power, stats);
  bobber = { x: 330 + metres * 7.2, y: SURFACE_Y + 6, fromX: 268, fromY: 196, t: 0 };
  bite = rollBite(game.spot, game.daypart, game.band, stats, rng);
  phase = 'flying';
  sfx.cast();
}

function hookSet() {
  if (!bite) return;
  fight = createFight(bite.species, bite.kg, statsOf(game), rng);
  phase = 'fight';
  sfx.hook(); splash(bobber.x, SURFACE_Y, 22, 180);
  say(`Hooked — ${bite.species.name}! Read the runs.`, 1.6);
}

function resolveFight() {
  const stats = statsOf(game);
  if (fight.over === 'landed') {
    const coins = catchValue(fight.species, fight.kg);
    const stars = starsFor(fight.kg, fight.species);
    const kept = keepCatch(game, fight.species, fight.kg, coins, stars);
    card = { species: fight.species, kg: fight.kg, coins, stars, kept,
      count: game.totalCaught, age: 0 };
    phase = 'card';
    sfx.landed(); splash(300, SURFACE_Y, 26, 200);
  } else {
    say(fight.over === 'snapped'
      ? 'The line snapped. Release through the surge.'
      : 'Slack line — the hook fell out. Keep some tension.', 2.6);
    if (fight.over === 'snapped') sfx.snap();
    phase = 'note';
  }
  fight = null; bite = null;
  void stats;
}

function afterCast() {
  card = null;
  const moved = spendCast(game);
  if (moved === 'ledger') {
    const { coins } = closeDay(game);
    game.screen = 'ledger';
    game.message = `Day ${game.day} closed: the creel sold for ${coins} coins.`;
    sfx.coin();
  } else {
    if (moved === 'daypart') say(`${DAYPARTS[game.daypart].name} now — the roster changes.`);
    phase = 'ready';
  }
}

function press() {
  if (game.screen !== 'fish') return;
  if (phase === 'ready') startCast();
  else if (phase === 'bite') hookSet();
  else if (phase === 'card' || phase === 'note') afterCast();
}

function release() {
  if (game.screen === 'fish' && phase === 'charging') releaseCast();
}

function update(dt) {
  clock += dt;
  noteLeft = Math.max(0, noteLeft - dt);
  particles = particles.filter((p) => (p.life -= dt) > 0);
  for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; }
  if (game.screen !== 'fish') return;

  if (phase === 'charging') {
    power = Math.min(1, power + dt * 0.85);
    if (power >= 1) releaseCast();
  } else if (phase === 'flying' && bobber) {
    bobber.t += dt * 1.7;
    if (bobber.t >= 1) {
      phase = 'waiting'; sfx.plip(); splash(bobber.x, SURFACE_Y, 10, 80);
      if (!bite) say('Nothing owns this band here, at this hour. Move or change depth.', 3);
    }
  } else if (phase === 'waiting') {
    if (!bite) { phase = 'note'; return; }
    bite.wait -= dt;
    if (bite.wait <= 0) { phase = 'bite'; bite.window = 0.95; sfx.bite(); splash(bobber.x, SURFACE_Y, 14, 110); }
  } else if (phase === 'bite' && bite) {
    bite.window -= dt;
    if (bite.window <= 0) { say('It spat the bait. Strike on the dip.'); phase = 'note'; bite = null; }
  } else if (phase === 'fight' && fight) {
    stepFight(fight, holding, dt);
    if (holding && (reelClick += dt) > 0.14) { reelClick = 0; sfx.reel(); }
    if (fight.jump > 0.55 && rng() < dt * 6) splash(fishPos().x, SURFACE_Y, 8, 120);
    if (fight.over) resolveFight();
  } else if (phase === 'card' && card) {
    card.age += dt;
  }
}

function fishPos() {
  const x = Math.min(880, 320 + fight.distance * 11);
  const depthY = SURFACE_Y + 46 + fight.species.band * 62;
  const leap = fight.jump * fight.jump * 150;
  return { x, y: depthY - leap, leap };
}

function drawLine(tip, toX, toY, tensionFrac) {
  ctx.strokeStyle = tensionFrac > 0.82 ? '#e84f3d' : 'rgba(240,248,250,0.92)';
  ctx.lineWidth = tensionFrac > 0.5 ? 2.6 : 1.8;
  const sag = (1 - tensionFrac) * 46;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + toX) / 2, Math.max(tip.y, toY) + sag, toX, toY);
  ctx.stroke();
}

function drawFishScreen(tip) {
  // Depth band picker: keys 1-4 or click. The band is the whole strategy.
  panelText(ctx, 'BAIT DEPTH', 36, 640, 14, '#ffffff', 'left', true);
  DEPTH_BANDS.forEach((band, i) => {
    const locked = i === 3 && !statsOf(game).deepBand;
    const rect = drawButton(ctx, 36 + i * 128, 650, 118, 44,
      `${i + 1} ${band}`, locked ? 'needs rod' : null, game.band === i);
    buttons.push({ ...rect, action: () => { game.band = i; } });
  });
  panelText(ctx, `${SPOTS[game.spot].name} · ${DAYPARTS[game.daypart].name} · ${game.castsLeft} casts`,
    36, 52, 17, '#ffffff', 'left', true);

  if (phase === 'ready') {
    panelText(ctx, 'Hold click / SPACE to charge the cast, release to throw.',
      460, 600, 20, '#ffffff', 'center', true);
  }
  if (phase === 'charging') {
    ctx.fillStyle = 'rgba(13,34,46,0.85)';
    ctx.beginPath(); ctx.roundRect(300, 552, 380, 40, 10); ctx.fill();
    ctx.fillStyle = '#f2a541';
    ctx.beginPath(); ctx.roundRect(308, 560, 364 * power, 24, 7); ctx.fill();
    panelText(ctx, `CAST POWER — ${Math.round(castDistance(power, statsOf(game)))} m`,
      490, 540, 16, '#ffffff', 'center', true);
  }
  if (bobber && (phase === 'flying' || phase === 'waiting' || phase === 'bite')) {
    let bx = bobber.x, by = bobber.y;
    if (phase === 'flying') {
      const t = bobber.t;
      bx = bobber.fromX + (bobber.x - bobber.fromX) * t;
      by = bobber.fromY + (bobber.y - bobber.fromY) * t - Math.sin(t * Math.PI) * 120;
    } else {
      const dip = phase === 'bite' ? 13 : Math.sin(clock * 3.2) * 3.5;
      by = SURFACE_Y + 4 + dip;
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(bx, SURFACE_Y + 8, 30 + Math.sin(clock * 4) * 7, 7, 0, 0, 7); ctx.stroke();
    }
    drawLine(tip, bx, by, 0.15);
    ctx.fillStyle = '#e84f3d';
    ctx.beginPath(); ctx.arc(bx, by, 9, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(bx, by, 9, 0, Math.PI); ctx.fill();
    if (phase === 'bite') {
      panelText(ctx, 'STRIKE!', bx, by - 44, 34, '#ffd98a', 'center', true);
    }
    if (phase === 'waiting' && bite) {
      // The bait hangs in its band; a shadow gathers under it.
      const baitY = SURFACE_Y + 46 + game.band * 62;
      ctx.strokeStyle = 'rgba(240,248,250,0.5)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(bx, by + 8); ctx.lineTo(bx, baitY); ctx.stroke();
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath(); ctx.arc(bx, baitY, 5, 0, 7); ctx.fill();
    }
  }
  if (phase === 'fight' && fight) {
    const pos = fishPos();
    const frac = fight.tension / fight.stats.tensionCap;
    drawLine(tip, pos.x - 40, pos.y - 6, frac);
    const len = 120 + Math.min(150, fight.kg * 26);
    drawFish(ctx, pos.x, pos.y, len, fight.species, -1, clock,
      fight.jump * 0.5 - 0.12);
    drawTensionGauge(ctx, fight);
    panelText(ctx, `${fight.species.name} · ${fight.kg.toFixed(2)} kg`,
      pos.x, pos.y - len * 0.42 - 26, 19, '#ffffff', 'center', true);
  }
  if (phase === 'card' && card) {
    drawFish(ctx, 470, 470, 300, card.species, 1, clock, -0.06);
    splash(470, SURFACE_Y + 190, 4, 60);
    drawCatchCard(ctx, card, clock);
  }
  if (noteLeft > 0 && note) {
    ctx.fillStyle = 'rgba(13,34,46,0.88)';
    ctx.beginPath(); ctx.roundRect(250, 592, 560, 44, 10); ctx.fill();
    panelText(ctx, note, 530, 621, 18, '#f7e3b0', 'center', true);
  }
}

function drawSpotsScreen() {
  ctx.fillStyle = 'rgba(13,34,46,0.72)';
  ctx.beginPath(); ctx.roundRect(190, 44, 540, 104, 16); ctx.fill();
  panelText(ctx, `DAY ${game.day} — ${DAYPARTS[game.daypart].name.toUpperCase()}`,
    460, 92, 34, '#ffffff', 'center', true);
  panelText(ctx, 'Spots and hours decide the roster. Pick where the ledger starts.',
    460, 126, 18, '#eaf6f8', 'center');
  SPOTS.forEach((spot, i) => {
    const x = 56 + (i % 3) * 286, y = 168 + Math.floor(i / 3) * 168;
    const here = SPECIES.filter((s) => s.spots.includes(i) && s.hours.includes(game.daypart));
    const rect = drawButton(ctx, x, y, 268, 140, spot.name, spot.note, game.spot === i);
    panelText(ctx, `${here.length} species biting now`,
      x + 134, y + 92, 15, game.spot === i ? '#5f4a26' : '#ffd98a', 'center', true);
    panelText(ctx, here.slice(0, 3).map((s) => s.name).join(' · '),
      x + 134, y + 118, 13, game.spot === i ? '#5f4a26' : '#9fc3cf', 'center');
    buttons.push({ ...rect, action: () => { game.spot = i; } });
  });
  const rect = drawButton(ctx, 330, 540, 260, 62, 'Fish here →', null, true);
  buttons.push({ ...rect, action: () => { game.screen = 'fish'; phase = 'ready'; } });
}

function drawLedgerScreen() {
  ctx.fillStyle = 'rgba(13,34,46,0.9)';
  ctx.fillRect(0, 0, PANEL_X, 720);
  panelText(ctx, `DAY ${game.day} LEDGER`, 460, 76, 36, '#f7e3b0', 'center', true);
  panelText(ctx, game.message, 460, 112, 18, '#cfe8ef', 'center');
  const day = game.ledger[game.ledger.length - 1];
  if (day) {
    panelText(ctx, `${day.fish} fish · ${day.kg} kg · sold for ${day.coins} coins`,
      460, 152, 22, '#ffffff', 'center', true);
  }
  panelText(ctx, `Coins in hand: ${game.coins} — gear changes the next cast`,
    460, 192, 17, '#ffd98a', 'center', true);
  GEAR.forEach((item, i) => {
    const x = 48 + (i % 3) * 288, y = 224 + Math.floor(i / 3) * 118;
    const owned = game.owned.includes(item.id);
    const afford = game.coins >= item.cost;
    const rect = drawButton(ctx, x, y, 272, 102,
      owned ? `✓ ${item.name}` : `${item.name} · ${item.cost}c`, item.note, owned);
    if (!owned && !afford) {
      ctx.fillStyle = 'rgba(13,34,46,0.45)';
      ctx.beginPath(); ctx.roundRect(x, y, 272, 102, 12); ctx.fill();
    }
    buttons.push({ ...rect, action: () => { if (buyGear(game, item.id)) sfx.coin(); } });
  });
  const label = game.day >= 7 ? 'Close the week →' : `Sleep — day ${game.day + 1} dawns →`;
  const rect = drawButton(ctx, 320, 596, 280, 62, label, null, true);
  buttons.push({ ...rect, action: () => { nextDay(game); phase = 'ready'; } });
}

function drawEndScreen() {
  ctx.fillStyle = 'rgba(13,34,46,0.92)';
  ctx.fillRect(0, 0, PANEL_X, 720);
  const totals = weekTotals(game);
  panelText(ctx, 'THE WEEK, IN THE LEDGER', 460, 170, 38, '#f7e3b0', 'center', true);
  panelText(ctx, `${totals.fish} fish kept · ${totals.kg} kg · ${totals.coins} coins earned`,
    460, 236, 24, '#ffffff', 'center', true);
  panelText(ctx, `best catch: ${game.bestName || '—'} ${game.bestKg.toFixed(2)} kg`,
    460, 282, 20, '#cfe8ef', 'center');
  panelText(ctx, totals.coins >= 700 ? 'The tide owes you nothing. Fine fishing.'
    : totals.coins >= 400 ? 'A ledger worth keeping. The deep band still calls.'
    : 'The water keeps its secrets another week.',
    460, 340, 19, '#ffd98a', 'center');
  const rect = drawButton(ctx, 340, 420, 240, 62, 'Fish another week', null, true);
  buttons.push({ ...rect, action: () => { game = newGame(1); phase = 'ready'; } });
}

function draw() {
  buttons = [];
  drawSkyAndWater(ctx, game, clock);
  const bend = phase === 'fight' && fight
    ? Math.min(1, fight.tension / fight.stats.tensionCap) : 0.12;
  const tip = drawShoreAndAngler(ctx, game, clock, bend);
  ctx.fillStyle = '#eaf6f8';
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (game.screen === 'spots') drawSpotsScreen();
  else if (game.screen === 'fish') drawFishScreen(tip);
  else if (game.screen === 'ledger') drawLedgerScreen();
  else drawEndScreen();
  drawLedgerPanel(ctx, game);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

// Screenshot staging: real renders of this same code, seeded and posed.
function stageShot() {
  if (!shot) return;
  game.coins = 86;
  game.owned = ['rod2', 'line2'];
  game.ledger = [
    { day: 1, fish: 7, kg: 11.4, coins: 96 },
    { day: 2, fish: 8, kg: 14.2, coins: 128 },
  ];
  game.creel = [
    { name: 'Dawn Perch', kg: 1.12, coins: 10, stars: 2 },
    { name: 'Reed Pike', kg: 2.84, coins: 34, stars: 2 },
    { name: 'Copper Bream', kg: 1.66, coins: 17, stars: 1 },
    { name: 'Sun Carp', kg: 2.41, coins: 24, stars: 2 },
    { name: 'Glass Minnow', kg: 0.22, coins: 1, stars: 1 },
    { name: 'Tide Runner', kg: 2.05, coins: 37, stars: 3 },
  ];
  game.totalCaught = 21;
  game.bestKg = 3.4; game.bestName = 'Mangrove Jack';
  if (shot === 'cover') {
    game.day = 3; game.daypart = 2; game.spot = 4; game.band = 1;
    game.screen = 'fish'; phase = 'fight';
    const koi = SPECIES.find((s) => s.name === 'Ember Koi');
    fight = createFight(koi, 2.7, statsOf(game), rng);
    fight.distance = 11; fight.tension = 88; fight.mood = 'run'; fight.jump = 0.92;
    say('Hooked — Ember Koi! Read the runs.', 99);
  } else if (shot === 'spots') {
    game.day = 1; game.daypart = 0; game.spot = 0;
    game.creel = []; game.ledger = []; game.totalCaught = 0; game.coins = 12;
    game.bestKg = 0; game.bestName = '';
    game.owned = []; game.screen = 'spots';
  } else if (shot === 'ledger') {
    game.day = 3; game.daypart = 3;
    game.ledger.push({ day: 3, fish: 6, kg: 10.3, coins: 123 });
    game.message = 'Day 3 closed: the creel sold for 123 coins.';
    game.screen = 'ledger';
  } else if (shot === 'species') {
    game.day = 2; game.daypart = 1; game.spot = 1;
    game.screen = 'fish'; phase = 'card';
    const runner = SPECIES.find((s) => s.name === 'Tide Runner');
    card = { species: runner, kg: 2.05, coins: 37, stars: 3, kept: 'kept', count: 14, age: 1 };
  }
  clock = 4.2;
}
stageShot();

function pointerPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (1280 / rect.width),
    y: (event.clientY - rect.top) * (720 / rect.height),
  };
}
canvas.addEventListener('pointerdown', (event) => {
  const pos = pointerPos(event);
  const hit = buttons.find((b) => pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h);
  if (hit) { hit.action(); return; }
  holding = true;
  press();
});
window.addEventListener('pointerup', () => { holding = false; release(); });
window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  if (event.code === 'Space') { event.preventDefault(); holding = true; press(); }
  if (event.key >= '1' && event.key <= '4') game.band = Number(event.key) - 1;
  if (event.key === 'm' || event.key === 'M') say(toggleMute() ? 'muted' : 'sound on', 1);
});
window.addEventListener('keyup', (event) => {
  if (event.code === 'Space') { holding = false; release(); }
});

requestAnimationFrame(frame);
