// Small synthesized sounds: plip, splash, reel clicks, the snap.
// No audio files, no network; everything is an oscillator with manners.
let ctx = null;
let muted = false;

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch { /* silence is also a sound */ }
}

export const sfx = {
  cast: () => tone(520, 0.18, 'sine', 0.05, 180),
  plip: () => tone(340, 0.12, 'sine', 0.07, 120),
  bite: () => { tone(880, 0.09, 'triangle', 0.09); setTimeout(() => tone(880, 0.09, 'triangle', 0.09), 110); },
  hook: () => tone(220, 0.16, 'square', 0.05, 440),
  splash: () => tone(160, 0.3, 'sawtooth', 0.04, 60),
  reel: () => tone(1250, 0.03, 'square', 0.015),
  snap: () => tone(1400, 0.22, 'sawtooth', 0.09, 90),
  landed: () => { tone(523, 0.14, 'triangle', 0.09); setTimeout(() => tone(784, 0.2, 'triangle', 0.09), 130); },
  coin: () => tone(1320, 0.12, 'triangle', 0.07, 1760),
};
