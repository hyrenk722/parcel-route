// Run state: the courier, the deck, the stamps (relics) and the route.
// Combat lives in combat.js; screens live in render.js.

import { makeRng } from './rng.js';
import { starterDeck, rewardPool, shopPrice, makeCard } from './cards.js';
import { generateRoute, nodeById } from './mapgen.js';

export const RELICS = {
  brassbell: { name: 'Brass Bell', art: '🔔', text: '+1 Energy on the first turn of each battle.' },
  thermos: { name: 'Thermos', art: '🍶', text: 'Heal 3 HP after each battle.' },
  bigsatchel: { name: 'Big Satchel', art: '🎒', text: 'Draw 1 extra card on the first turn.' },
  rainboots: { name: 'Rain Boots', art: '🥾', text: 'You cannot become Soaked.' },
  sparestring: { name: 'Spare String', art: '🧶', text: 'Start each battle with 6 Block.' },
  goldpostmark: { name: 'Golden Postmark', art: '🏅', text: 'Start each battle with 1 Muscle.' },
  routemap: { name: 'Route Map', art: '🧭', text: 'Post Office prices are 20% lower.' },
  luckystamp: { name: 'Lucky Stamp', art: '🍀', text: 'Gain 15 extra gold from Elites.' },
};

export function createRun(seed) {
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    screen: 'title',
    hp: 72,
    maxHp: 72,
    gold: 40,
    deck: starterDeck(),
    relics: [],
    route: generateRoute(rng),
    currentNodeId: null,
    visited: [],
    combat: null,
    reward: null,
    shop: null,
    event: null,
    message: '',
    log: [],
    stats: { battles: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, startedAt: Date.now() },
    deckView: false,
    upgradeMode: false,
    selectedNodeId: null,
  };
}

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

export function grantRelic(run, rng) {
  const pool = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  if (!pool.length) return null;
  const id = rng.pick(pool);
  run.relics.push(id);
  return id;
}

export function heal(run, amount) {
  run.hp = Math.min(run.maxHp, run.hp + amount);
}

export function enterNode(run, nodeId) {
  const node = nodeById(run.route, nodeId);
  if (!node) return;
  run.currentNodeId = nodeId;
  run.visited.push(nodeId);
  run.selectedNodeId = null;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    run.screen = 'combat-pending';
  } else if (node.kind === 'shop') {
    run.shop = makeShop(run);
    run.screen = 'shop';
  } else if (node.kind === 'rest') {
    run.upgradeMode = false;
    run.screen = 'rest';
  } else if (node.kind === 'event') {
    run.event = makeEvent(run);
    run.screen = 'event';
  }
}

export function completeNode(run) {
  const node = nodeById(run.route, run.currentNodeId);
  if (node) node.done = true;
  run.combat = null;
  run.reward = null;
  run.shop = null;
  run.event = null;
  run.upgradeMode = false;
  run.screen = 'map';
}

export function makeShop(run) {
  const discount = hasRelic(run, 'routemap') ? 0.8 : 1;
  const cards = rewardPool(run.rng, true).map((card) => ({
    card, price: Math.round(shopPrice(card) * discount), sold: false,
  }));
  const relicPool = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  const relic = relicPool.length ? { id: run.rng.pick(relicPool), price: Math.round(120 * discount), sold: false } : null;
  return { cards, relic, removePrice: Math.round(50 * discount), removed: false, healPrice: Math.round(30 * discount), healed: false };
}

const EVENTS = [
  {
    id: 'lostparcel',
    title: 'A Lost Parcel',
    art: '📦',
    text: 'A parcel with no address hums softly on the kerb. Something inside wants out — or wants paying.',
    choices: [
      { label: 'Open it: gain a random card', apply: 'card' },
      { label: 'Sell the contents: gain 45 gold', apply: 'gold' },
      { label: 'Leave it be', apply: 'none' },
    ],
  },
  {
    id: 'grandma',
    title: 'Kind Grandma',
    art: '👵',
    text: '“You look soaked through, dear.” She offers soup, and a steady hand with a needle and thread.',
    choices: [
      { label: 'Eat soup: heal 14 HP', apply: 'heal' },
      { label: 'Mend a card: upgrade a random card', apply: 'upgrade' },
      { label: 'Wave and hurry on', apply: 'none' },
    ],
  },
  {
    id: 'bridge',
    title: 'The Broken Bridge',
    art: '🌉',
    text: 'Planks are missing over the river. The ferryman waits, palm out. The water looks cold and honest.',
    choices: [
      { label: 'Pay the ferryman: lose 25 gold, gain a relic stamp', apply: 'ferry' },
      { label: 'Wade across: lose 8 HP, gain a card', apply: 'wade' },
      { label: 'Turn back to the long road', apply: 'none' },
    ],
  },
];

export function makeEvent(run) {
  return { ...run.rng.pick(EVENTS), resolved: '' };
}

export function applyEventChoice(run, choiceIndex) {
  const event = run.event;
  const choice = event.choices[choiceIndex];
  if (!choice) return;
  switch (choice.apply) {
    case 'card': {
      const card = rewardPool(run.rng, false)[0];
      run.deck.push(card);
      event.resolved = `Inside: a new card for your deck.`;
      break;
    }
    case 'gold':
      run.gold += 45;
      event.resolved = '45 gold, and the humming stops.';
      break;
    case 'heal':
      heal(run, 14);
      event.resolved = 'Warm soup. +14 HP.';
      break;
    case 'upgrade': {
      const candidates = run.deck.filter((c) => !c.up);
      if (candidates.length) run.rng.pick(candidates).up = true;
      event.resolved = 'One card mended and upgraded.';
      break;
    }
    case 'ferry': {
      if (run.gold >= 25) {
        run.gold -= 25;
        const relic = grantRelic(run, run.rng);
        event.resolved = relic ? `Across in style. New stamp: ${RELICS[relic].name}.` : 'Across in style.';
      } else {
        event.resolved = 'Not enough gold. The ferryman shrugs.';
      }
      break;
    }
    case 'wade': {
      run.hp = Math.max(1, run.hp - 8);
      run.deck.push(rewardPool(run.rng, false)[0]);
      event.resolved = 'Cold, but across. −8 HP, +1 card.';
      break;
    }
    default:
      event.resolved = 'You hurry on. The storm is not waiting.';
  }
}

export function makeReward(run, tier) {
  const goldBase = tier === 'elite' ? run.rng.int(30, 45) : tier === 'boss' ? 0 : run.rng.int(12, 22);
  const gold = goldBase + (tier === 'elite' && hasRelic(run, 'luckystamp') ? 15 : 0);
  return {
    tier,
    gold,
    cards: rewardPool(run.rng, tier === 'elite'),
    relic: tier === 'elite' ? grantRelic(run, run.rng) : null,
    taken: false,
  };
}

export function deckSummary(run) {
  const counts = new Map();
  for (const card of run.deck) {
    const key = card.id + (card.up ? '+' : '');
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return [...counts.entries()].map(([key, count]) => ({ key, count }));
}

export { makeCard };
