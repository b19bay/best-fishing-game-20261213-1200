// The ledger panel: what the day was worth, always on screen. Counted
// catch, coins, the week's ledger and owned gear live here; the tension
// gauge lives over the water where the fight is.
import { DAYPARTS, SPOTS, GEAR } from './spots.js';
import { PANEL_X, W, H } from './render-water.js';

export function panelText(ctx, text, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
  ctx.textAlign = 'left';
}

export function drawLedgerPanel(ctx, game) {
  ctx.fillStyle = 'rgba(13,34,46,0.94)';
  ctx.fillRect(PANEL_X, 0, W - PANEL_X, H);
  ctx.strokeStyle = 'rgba(159,195,207,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(PANEL_X + 1, 0); ctx.lineTo(PANEL_X + 1, H); ctx.stroke();
  const x = PANEL_X + 26;
  panelText(ctx, 'SLACKWATER', x, 48, 30, '#f7e3b0', 'left', true);
  panelText(ctx, 'hold to gain · release on the run', x, 74, 15, '#9fc3cf');
  panelText(ctx, `Day ${game.day} of 7 · ${DAYPARTS[game.daypart].name}`, x, 108, 19, '#ffffff', 'left', true);
  panelText(ctx, `${SPOTS[game.spot].name} · ${game.castsLeft} casts left`, x, 134, 16, '#cfe8ef');
  panelText(ctx, `Coins ${game.coins}`, x, 164, 19, '#ffd98a', 'left', true);
  panelText(ctx, `Caught this week: ${game.totalCaught}`, x + 150, 164, 16, '#cfe8ef');

  panelText(ctx, `CREEL — ${game.creel.length} fish counted`, x, 202, 16, '#f7e3b0', 'left', true);
  let y = 230;
  if (!game.creel.length) panelText(ctx, 'empty — the first cast is yours', x, y, 15, '#7d92a4');
  for (const fish of game.creel.slice(-8)) {
    panelText(ctx, `${'★'.repeat(fish.stars)} ${fish.name}`, x, y, 16, '#ffffff');
    panelText(ctx, `${fish.kg.toFixed(2)} kg · ${fish.coins}c`, W - 26, y, 15, '#ffd98a', 'right');
    y += 25;
  }
  const creelKg = game.creel.reduce((n, f) => n + f.kg, 0);
  const creelCoins = game.creel.reduce((n, f) => n + f.coins, 0);
  panelText(ctx, `today so far: ${creelKg.toFixed(1)} kg · ${creelCoins} coins at market`,
    x, 452, 15, '#9fc3cf');

  panelText(ctx, 'THE LEDGER', x, 492, 16, '#f7e3b0', 'left', true);
  y = 520;
  if (!game.ledger.length) panelText(ctx, 'no day closed yet', x, y, 15, '#7d92a4');
  for (const day of game.ledger.slice(-4)) {
    panelText(ctx, `Day ${day.day}: ${day.fish} fish · ${day.kg} kg`, x, y, 15, '#cfe8ef');
    panelText(ctx, `+${day.coins}c`, W - 26, y, 15, '#ffd98a', 'right');
    y += 24;
  }
  panelText(ctx, 'GEAR', x, 640, 16, '#f7e3b0', 'left', true);
  const ownedNames = GEAR.filter((g) => game.owned.includes(g.id)).map((g) => g.name);
  panelText(ctx, ownedNames.length ? ownedNames.join(' · ') : 'a borrowed rod and hope',
    x, 666, 14, '#cfe8ef');
  if (game.bestKg > 0) {
    panelText(ctx, `best: ${game.bestName} ${game.bestKg.toFixed(2)} kg`, x, 692, 14, '#9fc3cf');
  }
}

// Tension you can read at a glance: green gains, amber warns, red snaps.
export function drawTensionGauge(ctx, fight) {
  const x = 300, y = 44, w = 420, h = 26;
  const frac = Math.min(1, fight.tension / fight.stats.tensionCap);
  ctx.fillStyle = 'rgba(13,34,46,0.82)';
  ctx.beginPath(); ctx.roundRect(x - 16, y - 34, w + 32, h + 74, 12); ctx.fill();
  panelText(ctx, fight.mood === 'surge' ? 'IT RUNS — RELEASE!' :
    fight.mood === 'run' ? 'running — ease off' : 'resting — reel!',
    x, y - 10, 19, fight.mood === 'rest' ? '#a8e6b0' : '#ffb08a', 'left', true);
  ctx.fillStyle = '#22384a';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = frac > 0.82 ? '#e84f3d' : frac > 0.58 ? '#f2a541' : '#57c785';
  ctx.beginPath(); ctx.roundRect(x, y, Math.max(10, w * frac), h, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2;
  const snapX = x + w * 0.97;
  ctx.beginPath(); ctx.moveTo(snapX, y - 4); ctx.lineTo(snapX, y + h + 4); ctx.stroke();
  panelText(ctx, 'LINE TENSION', x, y + h + 24, 13, '#9fc3cf');
  panelText(ctx, `${Math.ceil(fight.distance)} m of line out`, x + w, y + h + 24, 15, '#ffffff', 'right', true);
  if (fight.tension < 9) {
    panelText(ctx, 'slack! the hook is slipping…', x + w / 2, y + h + 24, 15, '#ffb08a', 'center', true);
  }
}

export function drawButton(ctx, x, y, w, h, label, sub, active) {
  ctx.fillStyle = active ? 'rgba(247,227,176,0.96)' : 'rgba(13,34,46,0.88)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = active ? '#b56a35' : 'rgba(159,195,207,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.stroke();
  panelText(ctx, label, x + w / 2, y + (sub ? 30 : h / 2 + 7), 19,
    active ? '#274156' : '#ffffff', 'center', true);
  if (sub) panelText(ctx, sub, x + w / 2, y + 54, 14, active ? '#5f4a26' : '#9fc3cf', 'center');
  return { x, y, w, h };
}

export function drawCatchCard(ctx, card, t) {
  const x = 250, y = 150, w = 440, h = 210;
  const pop = Math.min(1, card.age * 4);
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(0.9 + pop * 0.1, 0.9 + pop * 0.1);
  ctx.translate(-w / 2, -h / 2);
  ctx.fillStyle = 'rgba(247,240,220,0.97)';
  ctx.beginPath(); ctx.roundRect(0, 0, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#b56a35'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(0, 0, w, h, 16); ctx.stroke();
  panelText(ctx, `CATCH #${card.count}`, w / 2, 42, 17, '#b56a35', 'center', true);
  panelText(ctx, card.species.name, w / 2, 82, 34, '#274156', 'center', true);
  panelText(ctx, `${'★'.repeat(card.stars)}${'☆'.repeat(3 - card.stars)}  ${card.kg.toFixed(2)} kg  ·  ${card.coins} coins`,
    w / 2, 118, 20, '#5f4a26', 'center');
  panelText(ctx, card.kept === 'kept' ? 'in the creel, counted in the ledger'
    : 'creel full — counted, admired, released', w / 2, 150, 16, '#5f4a26', 'center');
  panelText(ctx, 'click to cast again', w / 2, 186, 15, '#8a7a68', 'center');
  ctx.restore();
}
