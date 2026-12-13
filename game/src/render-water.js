// Sky, water and shore: the mood of the spot at the hour you chose.
// The scene is 1280x720; the right 360px belong to the ledger panel, so
// the water the interface must stay out of is the left 920.
import { DAYPARTS, SPOTS } from './spots.js';
import { drawShadowFish } from './render-fish.js';

export const W = 1280;
export const H = 720;
export const SURFACE_Y = 312;
export const PANEL_X = 920;
export const ROD_TIP = { x: 268, y: 196 };

export function drawSkyAndWater(ctx, game, t) {
  const part = DAYPARTS[game.daypart];
  const sky = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  sky.addColorStop(0, part.sky[0]);
  sky.addColorStop(1, part.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, SURFACE_Y);

  if (part.sun >= 0) {
    const sx = 140 + part.sun * 640;
    const sy = 238 - Math.sin(part.sun * Math.PI) * 150;
    const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 130);
    glow.addColorStop(0, 'rgba(255,240,200,0.95)');
    glow.addColorStop(0.25, 'rgba(255,220,150,0.55)');
    glow.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 140, sy - 140, 280, 280);
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath(); ctx.arc(sx, sy, 30, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = '#eef2ff';
    ctx.beginPath(); ctx.arc(742, 92, 26, 0, 7); ctx.fill();
    ctx.fillStyle = part.sky[0];
    ctx.beginPath(); ctx.arc(758, 82, 22, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 70; i++) {
      const x = (i * 173) % 900, y = (i * 97) % 230;
      ctx.fillRect(x, y, i % 5 === 0 ? 2.4 : 1.4, i % 5 === 0 ? 2.4 : 1.4);
    }
  }

  // Drifting clouds and far hills.
  ctx.fillStyle = game.daypart === 3 ? 'rgba(30,50,70,0.8)' : 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 260 + t * (6 + i * 2)) % 1080) - 80;
    const cy = 52 + (i % 3) * 38;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-36, 8, 24], [12, -12, 24]]) {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, 7); ctx.fill();
    }
  }
  ctx.fillStyle = game.daypart === 3 ? '#1d3547' : '#6d9683';
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  for (let x = 0; x <= PANEL_X; x += 46) {
    ctx.lineTo(x, SURFACE_Y - 34 - Math.abs(Math.sin(x * 0.011 + game.spot)) * 58);
  }
  ctx.lineTo(PANEL_X, SURFACE_Y);
  ctx.closePath(); ctx.fill();

  // Water: four depth bands, darker as the bait sinks.
  const water = ctx.createLinearGradient(0, SURFACE_Y, 0, H);
  water.addColorStop(0, part.water[0]);
  water.addColorStop(1, part.water[1]);
  ctx.fillStyle = water;
  ctx.fillRect(0, SURFACE_Y, W, H - SURFACE_Y);
  for (let band = 1; band < 4; band++) {
    const y = SURFACE_Y + band * 92;
    ctx.strokeStyle = 'rgba(255,255,255,0.13)';
    ctx.setLineDash([10, 14]);
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_X, y); ctx.stroke();
    ctx.setLineDash([]);
  }
  // Surface sparkle and slow ripples.
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = (i * 149 + Math.sin(t * 0.7 + i) * 14) % PANEL_X;
    const y = SURFACE_Y + 8 + (i % 4) * 13;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 26 + (i % 3) * 12, y); ctx.stroke();
  }
  // Weed beds and shadow fish keep the deep honest.
  ctx.strokeStyle = 'rgba(46,110,80,0.65)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 22; i++) {
    const x = 60 + (i * 97) % 840;
    const sway = Math.sin(t * 1.3 + i * 1.7) * 9;
    ctx.beginPath();
    ctx.moveTo(x, H);
    ctx.quadraticCurveTo(x + sway, H - 60, x + sway * 1.6, H - 96 - (i % 4) * 22);
    ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const x = ((i * 211 + t * (14 + i * 4)) % 980) - 40;
    drawShadowFish(ctx, x, SURFACE_Y + 70 + (i % 4) * 84, 64 + (i % 3) * 26, t + i, 0.32);
  }
}

// The shore each spot is named for, plus the dock and the angler.
export function drawShoreAndAngler(ctx, game, t, rodBend) {
  const spot = SPOTS[game.spot];
  const night = game.daypart === 3;
  // Dock planks.
  ctx.fillStyle = '#7a5a3d';
  ctx.fillRect(0, SURFACE_Y - 26, 238, 14);
  ctx.fillStyle = '#5f452e';
  for (let x = 8; x < 238; x += 34) ctx.fillRect(x, SURFACE_Y - 26, 3, 14);
  ctx.fillRect(26, SURFACE_Y - 12, 12, 74);
  ctx.fillRect(196, SURFACE_Y - 12, 12, 74);
  // Creel basket waiting for the count.
  ctx.fillStyle = '#a8762a';
  ctx.beginPath();
  ctx.moveTo(28, SURFACE_Y - 58); ctx.lineTo(84, SURFACE_Y - 58);
  ctx.lineTo(76, SURFACE_Y - 26); ctx.lineTo(36, SURFACE_Y - 26);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7d5518'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(56, SURFACE_Y - 58, 24, Math.PI, 0); ctx.stroke();

  if (spot.shore === 'reeds') {
    ctx.strokeStyle = '#5d7d3c'; ctx.lineWidth = 5;
    for (let i = 0; i < 26; i++) {
      const x = 238 + i * 9 + (i % 3) * 4;
      const sway = Math.sin(t * 1.6 + i) * 6;
      ctx.beginPath(); ctx.moveTo(x, SURFACE_Y + 26);
      ctx.quadraticCurveTo(x + sway, SURFACE_Y - 60, x + sway * 1.7, SURFACE_Y - 104 - (i % 5) * 12);
      ctx.stroke();
      ctx.fillStyle = '#7a5a3d';
      ctx.fillRect(x + sway * 1.7 - 3, SURFACE_Y - 128 - (i % 5) * 12, 6, 26);
    }
  } else if (spot.shore === 'mangrove') {
    ctx.strokeStyle = '#3d4a33'; ctx.lineWidth = 9;
    for (let i = 0; i < 7; i++) {
      const x = 800 + i * 18;
      ctx.beginPath(); ctx.moveTo(x, SURFACE_Y + 60);
      ctx.quadraticCurveTo(x - 26, SURFACE_Y - 40, x - 8, SURFACE_Y - 130);
      ctx.stroke();
    }
    ctx.fillStyle = night ? '#22402e' : '#3f6b45';
    for (const [x, y, r] of [[800, 150, 74], [866, 128, 62], [742, 176, 52]]) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
  } else if (spot.shore === 'cliff') {
    ctx.fillStyle = night ? '#3a3f4a' : '#8a7a68';
    ctx.beginPath();
    ctx.moveTo(700, SURFACE_Y); ctx.lineTo(768, 96); ctx.lineTo(848, 60);
    ctx.lineTo(PANEL_X, 150); ctx.lineTo(PANEL_X, SURFACE_Y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.moveTo(768, 96); ctx.lineTo(848, 60); ctx.lineTo(880, 150); ctx.lineTo(806, 190);
    ctx.closePath(); ctx.fill();
  } else if (spot.shore === 'jetty' || spot.shore === 'pier') {
    ctx.fillStyle = '#6b4e33';
    ctx.fillRect(700, SURFACE_Y - 20, 220, 12);
    for (const x of [716, 790, 864]) ctx.fillRect(x, SURFACE_Y - 8, 11, 66);
    // Lanterns: lit at dusk and night, the jetty's namesake.
    for (const x of [724, 852]) {
      ctx.fillStyle = '#4a3826'; ctx.fillRect(x, SURFACE_Y - 96, 7, 78);
      const lit = game.daypart >= 2;
      if (lit) {
        const glow = ctx.createRadialGradient(x + 3, SURFACE_Y - 104, 4, x + 3, SURFACE_Y - 104, 74);
        glow.addColorStop(0, 'rgba(255,205,110,0.9)');
        glow.addColorStop(1, 'rgba(255,205,110,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(x - 74, SURFACE_Y - 178, 150, 150);
      }
      ctx.fillStyle = lit ? '#ffd98a' : '#c9d4d8';
      ctx.fillRect(x - 8, SURFACE_Y - 118, 23, 27);
      ctx.fillStyle = '#4a3826';
      ctx.beginPath();
      ctx.moveTo(x - 12, SURFACE_Y - 118); ctx.lineTo(x + 3, SURFACE_Y - 132);
      ctx.lineTo(x + 19, SURFACE_Y - 118); ctx.closePath(); ctx.fill();
    }
  }

  // The angler: hat, coat, and a rod that bends with the tension.
  const ax = 168, ay = SURFACE_Y - 26;
  ctx.fillStyle = '#274156';
  ctx.fillRect(ax - 13, ay - 62, 26, 62);              // coat
  ctx.fillStyle = '#1d323e';
  ctx.fillRect(ax - 13, ay - 18, 11, 18);              // legs
  ctx.fillRect(ax + 3, ay - 18, 11, 18);
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(ax, ay - 76, 13, 0, 7); ctx.fill(); // head
  ctx.fillStyle = '#b56a35';
  ctx.beginPath(); ctx.ellipse(ax, ay - 86, 24, 7, 0, 0, 7); ctx.fill(); // hat brim
  ctx.fillRect(ax - 12, ay - 102, 24, 17);             // hat crown
  ctx.strokeStyle = '#274156'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax + 8, ay - 52); ctx.lineTo(ax + 38, ay - 40); ctx.stroke();
  // Rod: a curve whose tip drops as tension rises.
  const tipX = ROD_TIP.x - rodBend * 26;
  const tipY = ROD_TIP.y + rodBend * 58;
  ctx.strokeStyle = '#3d2c1c'; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(ax + 30, ay - 42);
  ctx.quadraticCurveTo(ax + 86, ay - 104 + rodBend * 30, tipX, tipY);
  ctx.stroke();
  return { x: tipX, y: tipY };
}
