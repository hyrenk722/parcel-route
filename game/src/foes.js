// The obstacles on the route. Each foe telegraphs its next move as an
// intent; combat.js rolls the next intent from these weighted patterns.

export const FOE_DEFS = {
  dog: {
    name: 'Grumpy Dog', art: '🐕', hp: 30, tier: 'normal',
    moves: [
      { kind: 'attack', value: 7, label: 'Bite', weight: 5 },
      { kind: 'attack', value: 4, hits: 2, label: 'Snap Snap', weight: 2 },
      { kind: 'debuff', status: 'tired', value: 1, label: 'Bark', weight: 2 },
      { kind: 'block', value: 6, label: 'Dig In', weight: 1 },
    ],
  },
  raincloud: {
    name: 'Rain Cloud', art: '🌧️', hp: 26, tier: 'normal',
    moves: [
      { kind: 'attack', value: 5, status: 'soaked', statusValue: 1, label: 'Drip & Soak', weight: 4 },
      { kind: 'attack', value: 8, label: 'Downpour', weight: 3 },
      { kind: 'block', value: 7, label: 'Thicken', weight: 2 },
    ],
  },
  gate: {
    name: 'Closed Gate', art: '🚧', hp: 38, tier: 'normal',
    moves: [
      { kind: 'block', value: 10, label: 'Barred', weight: 3 },
      { kind: 'attack', value: 9, label: 'Slam', weight: 4 },
      { kind: 'buff', status: 'muscle', value: 2, label: 'Reinforce', weight: 1 },
    ],
  },
  pigeons: {
    name: 'Pigeon Flock', art: '🐦', hp: 22, tier: 'normal',
    moves: [
      { kind: 'attack', value: 3, hits: 3, label: 'Peck Peck Peck', weight: 4 },
      { kind: 'debuff', status: 'tired', value: 1, label: 'Flutter', weight: 2 },
      { kind: 'block', value: 5, label: 'Scatter', weight: 2 },
    ],
  },
  mudhill: {
    name: 'Muddy Hill', art: '⛰️', hp: 44, tier: 'normal',
    moves: [
      { kind: 'attack', value: 8, label: 'Rockslide', weight: 3 },
      { kind: 'debuff', status: 'tired', value: 2, label: 'Slick Mud', weight: 2 },
      { kind: 'attack', value: 6, status: 'soaked', statusValue: 1, label: 'Mud Splash', weight: 2 },
    ],
  },
  postbox: {
    name: 'Runaway Postbox', art: '📬', hp: 52, tier: 'elite',
    moves: [
      { kind: 'attack', value: 11, label: 'Charge', weight: 3 },
      { kind: 'attack', value: 6, hits: 2, label: 'Lid Slam', weight: 3 },
      { kind: 'buff', status: 'muscle', value: 2, label: 'Wind Up', weight: 2 },
      { kind: 'block', value: 12, label: 'Lock Up', weight: 1 },
    ],
  },
  tornado: {
    name: 'Parcel Tornado', art: '🌪️', hp: 58, tier: 'elite',
    moves: [
      { kind: 'attack', value: 13, label: 'Spin', weight: 3 },
      { kind: 'attack', value: 7, status: 'soaked', statusValue: 2, label: 'Storm Toss', weight: 2 },
      { kind: 'debuff', status: 'tired', value: 2, label: 'Dizzy Gust', weight: 2 },
    ],
  },
  stormfront: {
    name: 'The Storm Front', art: '⛈️', hp: 120, tier: 'boss',
    moves: [
      { kind: 'attack', value: 10, label: 'Gust Front', weight: 3 },
      { kind: 'attack', value: 8, status: 'soaked', statusValue: 2, label: 'Downpour', weight: 3 },
      { kind: 'attack', value: 6, hits: 2, label: 'Hail', weight: 2 },
      { kind: 'buff', status: 'muscle', value: 2, label: 'Gather', weight: 1 },
      { kind: 'summon', summon: 'raincloud', label: 'Call the Rain', weight: 1 },
    ],
  },
};

const NORMAL_POOL = ['dog', 'raincloud', 'gate', 'pigeons', 'mudhill'];
const ELITE_POOL = ['postbox', 'tornado'];

export function rollEncounter(rng, tier, rowIndex) {
  if (tier === 'boss') return ['stormfront'];
  if (tier === 'elite') return [rng.pick(ELITE_POOL)];
  const count = rowIndex < 2 ? 1 : rng.chance(0.55) ? 2 : 1;
  const foes = [];
  for (let i = 0; i < count; i++) foes.push(rng.pick(NORMAL_POOL));
  return foes;
}

export function rollIntent(rng, foe) {
  const def = FOE_DEFS[foe.defId];
  const bag = [];
  for (const move of def.moves) {
    if (move.kind === 'summon' && foe.summoned) continue;
    for (let i = 0; i < move.weight; i++) bag.push(move);
  }
  return { ...rng.pick(bag) };
}

export function intentText(intent) {
  if (!intent) return '…';
  if (intent.kind === 'attack') {
    const hits = intent.hits ? ` ×${intent.hits}` : '';
    const soak = intent.status === 'soaked' ? ` +Soaked ${intent.statusValue}` : '';
    return `⚔ ${intent.label} ${intent.value}${hits}${soak}`;
  }
  if (intent.kind === 'block') return `🛡 ${intent.label} ${intent.value}`;
  if (intent.kind === 'buff') return `⬆ ${intent.label} +${intent.value} Muscle`;
  if (intent.kind === 'debuff') return `⬇ ${intent.label}: ${intent.status === 'tired' ? 'Tired' : intent.status} ${intent.value}`;
  if (intent.kind === 'summon') return `☁ ${intent.label}`;
  return intent.label;
}
