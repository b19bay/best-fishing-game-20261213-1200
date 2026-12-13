// The eighteen species of Slackwater. Every fish owns one depth band
// (0 surface, 1 shallow, 2 mid, 3 deep) and keeps its own hours, so where
// and when you cast decides what can bite. Colours and markings are the
// species' own: the renderer draws what this table says.
export const DEPTH_BANDS = ['surface', 'shallow', 'mid-water', 'deep'];

export const SPECIES = [
  { name: 'Glass Minnow', band: 0, spots: [0, 1, 4], hours: [0, 1, 2], rarity: 10,
    kg: [0.05, 0.3], coinsPerKg: 6, strength: 0.25, stamina: 4,
    body: '#cfe8ef', belly: '#ffffff', fin: '#9fd4e2', mark: 'plain', deep: 0.32 },
  { name: 'Dawn Perch', band: 1, spots: [0, 1], hours: [0, 2], rarity: 8,
    kg: [0.3, 1.4], coinsPerKg: 9, strength: 0.45, stamina: 7,
    body: '#e8a33d', belly: '#f7e3b0', fin: '#c96f2e', mark: 'stripes', deep: 0.5 },
  { name: 'Reed Pike', band: 1, spots: [0, 2], hours: [0, 1], rarity: 5,
    kg: [0.8, 3.6], coinsPerKg: 12, strength: 0.8, stamina: 10,
    body: '#5d7d3c', belly: '#d9e2b8', fin: '#42592a', mark: 'spots', deep: 0.3 },
  { name: 'Copper Bream', band: 2, spots: [1, 4], hours: [1, 2], rarity: 7,
    kg: [0.5, 2.2], coinsPerKg: 10, strength: 0.55, stamina: 8,
    body: '#b56a35', belly: '#eec39a', fin: '#8a4c22', mark: 'plain', deep: 0.62 },
  { name: 'Moon Dace', band: 0, spots: [2, 4], hours: [3], rarity: 6,
    kg: [0.1, 0.6], coinsPerKg: 14, strength: 0.35, stamina: 5,
    body: '#aebfe0', belly: '#eef2ff', fin: '#7d92c4', mark: 'spots', deep: 0.36 },
  { name: 'Lantern Eel', band: 3, spots: [2, 4], hours: [3], rarity: 3,
    kg: [0.6, 2.8], coinsPerKg: 22, strength: 0.9, stamina: 13,
    body: '#2e4a5a', belly: '#7fb7a5', fin: '#1d323e', mark: 'glow', deep: 0.22 },
  { name: 'Stone Trout', band: 2, spots: [3], hours: [0, 1, 2], rarity: 6,
    kg: [0.4, 1.9], coinsPerKg: 16, strength: 0.7, stamina: 9,
    body: '#7a8b7f', belly: '#e6d7c3', fin: '#c46a4a', mark: 'spots', deep: 0.42 },
  { name: 'Cove Snapper', band: 2, spots: [3, 1], hours: [1, 2], rarity: 5,
    kg: [0.9, 4.2], coinsPerKg: 15, strength: 0.95, stamina: 12,
    body: '#c94f42', belly: '#f2c9a8', fin: '#93332b', mark: 'plain', deep: 0.55 },
  { name: 'Mangrove Jack', band: 1, spots: [2], hours: [0, 2, 3], rarity: 4,
    kg: [0.7, 3.4], coinsPerKg: 17, strength: 1.0, stamina: 12,
    body: '#8a6d3b', belly: '#e8d9ae', fin: '#5f4a26', mark: 'bands', deep: 0.48 },
  { name: 'Silver Gar', band: 0, spots: [1, 3], hours: [1], rarity: 5,
    kg: [0.2, 1.1], coinsPerKg: 13, strength: 0.6, stamina: 6,
    body: '#d7dee2', belly: '#ffffff', fin: '#3f7d8c', mark: 'plain', deep: 0.2 },
  { name: 'Deep Char', band: 3, spots: [3], hours: [0, 3], rarity: 4,
    kg: [0.8, 3.9], coinsPerKg: 20, strength: 1.05, stamina: 14,
    body: '#4a5d8a', belly: '#e8a37c', fin: '#2e3d5e', mark: 'spots', deep: 0.44 },
  { name: 'Mud Catfish', band: 3, spots: [0, 2], hours: [2, 3], rarity: 5,
    kg: [1.2, 6.5], coinsPerKg: 11, strength: 1.1, stamina: 16,
    body: '#5a5148', belly: '#cbbfa8', fin: '#3d372f', mark: 'plain', deep: 0.4 },
  { name: 'Ember Koi', band: 1, spots: [4], hours: [0, 2], rarity: 2,
    kg: [0.9, 3.0], coinsPerKg: 34, strength: 0.85, stamina: 11,
    body: '#f2ede2', belly: '#ffffff', fin: '#d9542e', mark: 'koi', deep: 0.5 },
  { name: 'Tide Runner', band: 1, spots: [1, 3], hours: [0, 2], rarity: 4,
    kg: [0.6, 2.6], coinsPerKg: 18, strength: 1.15, stamina: 10,
    body: '#2e7d8c', belly: '#d9f0ea', fin: '#1d5563', mark: 'stripes', deep: 0.38 },
  { name: 'Old Sturgeon', band: 3, spots: [1], hours: [3], rarity: 1,
    kg: [4.0, 14.0], coinsPerKg: 26, strength: 1.5, stamina: 24,
    body: '#6b7280', belly: '#d8d5c9', fin: '#454b54', mark: 'bands', deep: 0.34 },
  { name: 'Sun Carp', band: 2, spots: [0, 4], hours: [1], rarity: 6,
    kg: [0.7, 3.2], coinsPerKg: 10, strength: 0.65, stamina: 10,
    body: '#d9a441', belly: '#f7e7bd', fin: '#a8762a', mark: 'plain', deep: 0.58 },
  { name: 'Dusk Mackerel', band: 0, spots: [3, 1], hours: [2], rarity: 7,
    kg: [0.3, 1.2], coinsPerKg: 12, strength: 0.75, stamina: 7,
    body: '#3d6e8c', belly: '#e8f2f2', fin: '#274a61', mark: 'stripes', deep: 0.34 },
  { name: 'Ledger Leviathan', band: 3, spots: [4], hours: [3], rarity: 1,
    kg: [6.0, 18.0], coinsPerKg: 40, strength: 1.7, stamina: 30,
    body: '#274156', belly: '#9fc3cf', fin: '#16283a', mark: 'glow', deep: 0.46 },
];

export function speciesAt(spotIndex, daypart, band) {
  return SPECIES.filter((s) =>
    s.band === band && s.spots.includes(spotIndex) && s.hours.includes(daypart));
}
