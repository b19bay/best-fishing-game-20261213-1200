// Drawing a fish that looks like its species: body depth, markings and
// colours all come from the species table. One painter for the fight, the
// catch card and the underwater shadows.
export function drawFish(ctx, x, y, len, species, facing, t, bend = 0) {
  const deep = len * species.deep;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.rotate(bend);

  // Tail, sweeping with the swim.
  const wag = Math.sin(t * 7) * len * 0.06;
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.62, -deep * 0.72 + wag, -len * 0.68, -deep * 0.62 + wag);
  ctx.quadraticCurveTo(-len * 0.58, wag * 0.4, -len * 0.68, deep * 0.62 + wag);
  ctx.quadraticCurveTo(-len * 0.62, deep * 0.72 + wag, -len * 0.42, 0);
  ctx.fill();

  // Body: a lens from tail to nose, belly lighter than back.
  const grad = ctx.createLinearGradient(0, -deep / 2, 0, deep / 2);
  grad.addColorStop(0, species.body);
  grad.addColorStop(0.62, species.body);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-len * 0.48, 0);
  ctx.quadraticCurveTo(-len * 0.1, -deep * 0.62, len * 0.34, -deep * 0.3);
  ctx.quadraticCurveTo(len * 0.52, -deep * 0.08, len * 0.52, 0);
  ctx.quadraticCurveTo(len * 0.52, deep * 0.1, len * 0.34, deep * 0.32);
  ctx.quadraticCurveTo(-len * 0.1, deep * 0.62, -len * 0.48, 0);
  ctx.fill();

  // Markings, clipped to the body.
  ctx.save();
  ctx.clip();
  if (species.mark === 'stripes') {
    ctx.strokeStyle = 'rgba(20,40,50,0.45)';
    ctx.lineWidth = len * 0.045;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-len * 0.3 + i * len * 0.16, -deep * 0.55);
      ctx.quadraticCurveTo(-len * 0.36 + i * len * 0.16, 0, -len * 0.3 + i * len * 0.16, deep * 0.55);
      ctx.stroke();
    }
  } else if (species.mark === 'bands') {
    ctx.fillStyle = 'rgba(20,40,50,0.35)';
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(-len * 0.28 + i * len * 0.26, -deep * 0.6, len * 0.11, deep * 1.2);
    }
  } else if (species.mark === 'spots') {
    ctx.fillStyle = 'rgba(30,45,40,0.5)';
    for (let i = 0; i < 14; i++) {
      const px = -len * 0.4 + ((i * 37) % 80) / 100 * len;
      const py = -deep * 0.35 + ((i * 53) % 70) / 100 * deep;
      ctx.beginPath(); ctx.arc(px, py, len * 0.028, 0, 7); ctx.fill();
    }
  } else if (species.mark === 'koi') {
    ctx.fillStyle = '#d9542e';
    for (const [px, py, r] of [[-0.25, -0.12, 0.16], [0.08, 0.1, 0.2], [0.34, -0.14, 0.13]]) {
      ctx.beginPath(); ctx.arc(len * px, deep * py, len * r * 0.5, 0, 7); ctx.fill();
    }
  } else if (species.mark === 'glow') {
    ctx.fillStyle = 'rgba(140,240,210,0.9)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.38 + i * len * 0.15, deep * 0.18, len * 0.032, 0, 7);
      ctx.fill();
    }
  }
  ctx.restore();

  // Dorsal and pectoral fins.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.12, -deep * 0.48);
  ctx.quadraticCurveTo(len * 0.08, -deep * 0.85, len * 0.24, -deep * 0.4);
  ctx.quadraticCurveTo(len * 0.05, -deep * 0.34, -len * 0.12, -deep * 0.48);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(len * 0.12, deep * 0.22);
  ctx.quadraticCurveTo(len * 0.02, deep * 0.62, -len * 0.1, deep * 0.6);
  ctx.quadraticCurveTo(len * 0.02, deep * 0.3, len * 0.12, deep * 0.22);
  ctx.fill();

  // Gill curve, eye, mouth.
  ctx.strokeStyle = 'rgba(20,40,50,0.4)';
  ctx.lineWidth = Math.max(1.5, len * 0.014);
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, deep * 0.42, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#10222e';
  ctx.beginPath(); ctx.arc(len * 0.38, -deep * 0.14, Math.max(2.4, len * 0.035), 0, 7); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(len * 0.395, -deep * 0.18, Math.max(1, len * 0.013), 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,50,0.55)';
  ctx.beginPath();
  ctx.arc(len * 0.5, deep * 0.06, len * 0.045, 0.4, 2.2);
  ctx.stroke();
  ctx.restore();
}

// A dark shape under the surface: the spot is alive before anything bites.
export function drawShadowFish(ctx, x, y, len, t, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#0d2c3d';
  const wag = Math.sin(t * 5 + x) * len * 0.05;
  ctx.beginPath();
  ctx.moveTo(x - len / 2, y + wag);
  ctx.quadraticCurveTo(x, y - len * 0.22, x + len / 2, y);
  ctx.quadraticCurveTo(x, y + len * 0.22, x - len / 2, y + wag);
  ctx.fill();
  ctx.restore();
}
