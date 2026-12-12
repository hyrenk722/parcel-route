// Every card in Parcel Route. A card definition is data; combat.js reads
// the effect fields. `up` is the upgraded version rest stops can stamp on.

export const CARD_DEFS = {
  toss: {
    name: 'Toss Parcel', cost: 1, kind: 'attack', rarity: 'starter', target: 'foe',
    art: '📦', text: 'Deal 6 damage.', damage: 6,
    up: { text: 'Deal 9 damage.', damage: 9 },
  },
  wrap: {
    name: 'Wrap Tight', cost: 1, kind: 'skill', rarity: 'starter', target: 'self',
    art: '🧵', text: 'Gain 5 Block.', block: 5,
    up: { text: 'Gain 8 Block.', block: 8 },
  },
  express: {
    name: 'Express Stamp', cost: 0, kind: 'skill', rarity: 'starter', target: 'self',
    art: '✉️', text: 'Draw 1 card.', draw: 1,
    up: { text: 'Draw 2 cards.', draw: 2 },
  },
  detour: {
    name: 'Detour', cost: 1, kind: 'skill', rarity: 'starter', target: 'self',
    art: '🗺️', text: 'Gain 4 Block. Draw 1 card.', block: 4, draw: 1,
    up: { text: 'Gain 6 Block. Draw 1 card.', block: 6, draw: 1 },
  },
  papercut: {
    name: 'Paper Cut', cost: 0, kind: 'attack', rarity: 'common', target: 'foe',
    art: '📄', text: 'Deal 3 damage.', damage: 3,
    up: { text: 'Deal 5 damage.', damage: 5 },
  },
  heavybox: {
    name: 'Heavy Box', cost: 2, kind: 'attack', rarity: 'common', target: 'foe',
    art: '🧱', text: 'Deal 14 damage.', damage: 14,
    up: { text: 'Deal 18 damage.', damage: 18 },
  },
  doublestamp: {
    name: 'Double Stamp', cost: 1, kind: 'attack', rarity: 'common', target: 'foe',
    art: '🔖', text: 'Deal 4 damage twice.', damage: 4, hits: 2,
    up: { text: 'Deal 5 damage twice.', damage: 5, hits: 2 },
  },
  fragile: {
    name: 'Fragile!', cost: 1, kind: 'skill', rarity: 'common', target: 'foe',
    art: '⚠️', text: 'Apply 2 Fragile. Fragile foes take 50% more damage.', fragile: 2,
    up: { cost: 0, text: 'Apply 2 Fragile. Fragile foes take 50% more damage.' },
  },
  twine: {
    name: 'String & Twine', cost: 1, kind: 'skill', rarity: 'common', target: 'foe',
    art: '🪢', text: 'Apply 2 Tired. Tired foes deal 25% less damage.', tired: 2,
    up: { text: 'Apply 3 Tired. Tired foes deal 25% less damage.', tired: 3 },
  },
  bubblewrap: {
    name: 'Bubble Wrap', cost: 2, kind: 'skill', rarity: 'common', target: 'self',
    art: '🫧', text: 'Gain 12 Block.', block: 12,
    up: { text: 'Gain 16 Block.', block: 16 },
  },
  returntosender: {
    name: 'Return to Sender', cost: 1, kind: 'attack', rarity: 'common', target: 'foe',
    art: '↩️', text: 'Deal 5 damage. If the foe plans to attack, deal 5 more.', damage: 5, bonusVsAttack: 5,
    up: { text: 'Deal 7 damage. If the foe plans to attack, deal 6 more.', damage: 7, bonusVsAttack: 6 },
  },
  postagedue: {
    name: 'Postage Due', cost: 1, kind: 'attack', rarity: 'common', target: 'foe',
    art: '🪙', text: 'Deal 8 damage. Gain 6 gold.', damage: 8, gold: 6,
    up: { text: 'Deal 10 damage. Gain 8 gold.', damage: 10, gold: 8 },
  },
  coffeesip: {
    name: 'Coffee Sip', cost: 0, kind: 'skill', rarity: 'uncommon', target: 'self',
    art: '☕', text: 'Gain 1 Energy. Exhaust.', energy: 1, exhaust: true,
    up: { text: 'Gain 2 Energy. Exhaust.', energy: 2, exhaust: true },
  },
  shortcut: {
    name: 'Route Shortcut', cost: 1, kind: 'skill', rarity: 'uncommon', target: 'self',
    art: '🧭', text: 'Draw 2 cards.', draw: 2,
    up: { cost: 0, text: 'Draw 2 cards.' },
  },
  sorting: {
    name: 'Sorting Frenzy', cost: 2, kind: 'skill', rarity: 'uncommon', target: 'self',
    art: '🗂️', text: 'Draw 3 cards. Gain 1 Energy.', draw: 3, energy: 1,
    up: { text: 'Draw 4 cards. Gain 1 Energy.', draw: 4, energy: 1 },
  },
  raincoat: {
    name: 'Raincoat', cost: 1, kind: 'skill', rarity: 'uncommon', target: 'self',
    art: '🧥', text: 'Gain 7 Block. Remove Soaked and Tired from you.', block: 7, cleanse: true,
    up: { text: 'Gain 10 Block. Remove Soaked and Tired from you.', block: 10, cleanse: true },
  },
  carefulhands: {
    name: 'Careful Hands', cost: 1, kind: 'skill', rarity: 'uncommon', target: 'self',
    art: '🧤', text: 'Gain 7 Block. Your next card costs 1 less.', block: 7, discount: 1,
    up: { text: 'Gain 9 Block. Your next card costs 1 less.', block: 9, discount: 1 },
  },
  aerialdrop: {
    name: 'Aerial Drop', cost: 2, kind: 'attack', rarity: 'uncommon', target: 'all',
    art: '🪂', text: 'Deal 7 damage to ALL foes.', damage: 7,
    up: { text: 'Deal 10 damage to ALL foes.', damage: 10 },
  },
  bigstamp: {
    name: 'Big Stamp', cost: 2, kind: 'attack', rarity: 'uncommon', target: 'foe',
    art: '📮', text: 'Deal 11 damage. Apply 1 Fragile.', damage: 11, fragile: 1,
    up: { text: 'Deal 14 damage. Apply 2 Fragile.', damage: 14, fragile: 2 },
  },
  lunchbreak: {
    name: 'Lunch Break', cost: 1, kind: 'skill', rarity: 'uncommon', target: 'self',
    art: '🍱', text: 'Heal 3 HP. Gain 5 Block.', heal: 3, block: 5,
    up: { text: 'Heal 5 HP. Gain 7 Block.', heal: 5, block: 7 },
  },
  musclememory: {
    name: 'Muscle Memory', cost: 1, kind: 'power', rarity: 'rare', target: 'self',
    art: '💪', text: 'Gain 2 Muscle. Muscle adds damage to your attacks.', muscle: 2,
    up: { text: 'Gain 3 Muscle. Muscle adds damage to your attacks.', muscle: 3 },
  },
  addressbook: {
    name: 'Address Book', cost: 1, kind: 'power', rarity: 'rare', target: 'self',
    art: '📖', text: 'Draw 1 extra card at the start of each turn.', drawPerTurn: 1,
    up: { cost: 0, text: 'Draw 1 extra card at the start of each turn.' },
  },
  rushhour: {
    name: 'Rush Hour', cost: 2, kind: 'skill', rarity: 'rare', target: 'self',
    art: '🚲', text: 'Gain 2 Energy. Draw 1 card.', energy: 2, draw: 1,
    up: { text: 'Gain 3 Energy. Draw 1 card.', energy: 3, draw: 1 },
  },
  patchkit: {
    name: 'Patch Kit', cost: 1, kind: 'skill', rarity: 'rare', target: 'self',
    art: '🩹', text: 'Heal 5 HP. Exhaust.', heal: 5, exhaust: true,
    up: { text: 'Heal 8 HP. Exhaust.', heal: 8, exhaust: true },
  },
  vanhorn: {
    name: 'Van Horn', cost: 1, kind: 'skill', rarity: 'rare', target: 'foe',
    art: '📣', text: 'Stun a foe: it skips its next action. Exhaust.', stun: 1, exhaust: true,
    up: { cost: 0, text: 'Stun a foe: it skips its next action. Exhaust.' },
  },
};

export function cardDef(instance) {
  const base = CARD_DEFS[instance.id];
  if (!base) return null;
  if (!instance.up || !base.up) return base;
  return { ...base, ...base.up };
}

export function makeCard(id, up = false) {
  return { id, up };
}

export function starterDeck() {
  return [
    makeCard('toss'), makeCard('toss'), makeCard('toss'), makeCard('toss'),
    makeCard('wrap'), makeCard('wrap'), makeCard('wrap'), makeCard('wrap'),
    makeCard('express'), makeCard('detour'),
  ];
}

export function rewardPool(rng, elite = false) {
  const ids = Object.keys(CARD_DEFS).filter((id) => CARD_DEFS[id].rarity !== 'starter');
  const weighted = [];
  for (const id of ids) {
    const rarity = CARD_DEFS[id].rarity;
    const weight = rarity === 'common' ? 6 : rarity === 'uncommon' ? (elite ? 5 : 3) : (elite ? 3 : 1);
    for (let i = 0; i < weight; i++) weighted.push(id);
  }
  const offers = [];
  const seen = new Set();
  while (offers.length < 3) {
    const id = rng.pick(weighted);
    if (seen.has(id)) continue;
    seen.add(id);
    offers.push(makeCard(id));
  }
  return offers;
}

export function shopPrice(card) {
  const rarity = CARD_DEFS[card.id].rarity;
  return rarity === 'rare' ? 85 : rarity === 'uncommon' ? 55 : 35;
}
