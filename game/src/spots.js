// Five spots, four dayparts, nine pieces of gear. A spot is a promise about
// which depth bands hold fish; a daypart changes the sky and the roster;
// gear changes what the cast can reach and what the line can hold.
export const DAYPARTS = [
  { name: 'Dawn', sky: ['#f7c98b', '#f2e3c2'], water: ['#3d7d8c', '#173f52'], sun: 0.16 },
  { name: 'Noon', sky: ['#8fd0e8', '#dff3f2'], water: ['#2e8ca3', '#14455e'], sun: 0.5 },
  { name: 'Dusk', sky: ['#e88a5a', '#f7d9a8'], water: ['#356b7d', '#122f45'], sun: 0.84 },
  { name: 'Night', sky: ['#16283a', '#2e4a5a'], water: ['#1d4258', '#0b2233'], sun: -1 },
];

export const SPOTS = [
  { name: 'Reed Marsh', note: 'perch and pike in the shallows',
    bands: [0, 1, 2, 3], shore: 'reeds', hue: '#7d9b57' },
  { name: 'Stone Pier', note: 'deep water off the end stones',
    bands: [0, 1, 2, 3], shore: 'pier', hue: '#8a8d90' },
  { name: 'Mangrove Shade', note: 'jack and eel under the roots',
    bands: [0, 1, 2, 3], shore: 'mangrove', hue: '#4a6b4f' },
  { name: 'Cliff Cove', note: 'trout, snapper and deep char',
    bands: [0, 1, 2, 3], shore: 'cliff', hue: '#9b7d63' },
  { name: 'Lantern Jetty', note: 'koi by day, leviathan by night',
    bands: [0, 1, 2, 3], shore: 'jetty', hue: '#b56a35' },
];

// Gear is bought at the day-end ledger with the day's coins. Each piece
// changes a number the player can feel on the next cast.
export const GEAR = [
  { id: 'rod2', name: 'Split-cane Rod', cost: 40, note: 'cast 25% farther, reach deep band' },
  { id: 'line2', name: 'Braided Line', cost: 35, note: 'line holds 30% more tension' },
  { id: 'reel2', name: 'Fast Reel', cost: 45, note: 'gain line 30% quicker' },
  { id: 'lure', name: 'Ember Lure', cost: 50, note: 'rare fish bite twice as often' },
  { id: 'lantern', name: 'Jetty Lantern', cost: 30, note: 'night bites come twice as fast' },
  { id: 'creel', name: 'Deep Creel', cost: 40, note: 'keep 14 fish a day, not 9' },
  { id: 'rod3', name: 'Tideglass Rod', cost: 110, note: 'cast 55% farther, softer tip' },
  { id: 'line3', name: 'Ledger Line', cost: 100, note: 'line holds 65% more tension' },
  { id: 'reel3', name: 'Clockwork Reel', cost: 120, note: 'gain line 65% quicker' },
];

export function gearStats(owned) {
  const has = (id) => owned.includes(id);
  return {
    castReach: has('rod3') ? 1.55 : has('rod2') ? 1.25 : 1.0,
    deepBand: has('rod2') || has('rod3'),
    tensionCap: has('line3') ? 165 : has('line2') ? 130 : 100,
    reelRate: has('reel3') ? 1.65 : has('reel2') ? 1.3 : 1.0,
    rareBoost: has('lure') ? 2 : 1,
    nightSpeed: has('lantern') ? 2 : 1,
    creelSize: has('creel') ? 14 : 9,
  };
}
