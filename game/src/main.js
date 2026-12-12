// Boot and wiring: clicks and keys drive the state machines in state.js
// and combat.js; render.js paints after every move.

import { createRun, enterNode, completeNode, makeReward, applyEventChoice, heal, RELICS } from './state.js';
import { startCombat, playCard, endTurn, needsTarget, canPlay } from './combat.js';
import { nodeById, reachableNodes } from './mapgen.js';
import { cardDef, shopPrice } from './cards.js';
import { render } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { stageShot } from './shots.js';

const root = document.getElementById('app');
const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
const shotParam = params.get('shot');

let run;
if (shotParam) {
  run = stageShot(Number(shotParam) || 1);
} else {
  const seed = Number(params.get('seed')) || Math.floor(Math.random() * 1e9);
  run = createRun(seed);
}

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  stage.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

function paint() {
  render(run, root);
}

function beginNodeCombat() {
  const node = nodeById(run.route, run.currentNodeId);
  const tier = node.kind === 'boss' ? 'boss' : node.kind === 'elite' ? 'elite' : 'battle';
  startCombat(run, tier, node.row);
  run.screen = 'combat';
  sfx.stamp();
}

function afterCombat() {
  const c = run.combat;
  if (!c.won) {
    run.screen = 'defeat';
    sfx.lose();
    return;
  }
  if (c.tier === 'boss') {
    run.screen = 'victory';
    sfx.win();
    return;
  }
  run.reward = makeReward(run, c.tier);
  run.gold += run.reward.gold;
  run.screen = 'reward';
  sfx.coin();
}

function tryPlayCard(index) {
  const c = run.combat;
  if (!c || c.over) return;
  if (!canPlay(run, index)) return;
  if (needsTarget(run, index)) {
    c.selected = c.selected === index ? -1 : index;
    paint();
    return;
  }
  const def = cardDef(c.hand[index]);
  if (playCard(run, index)) {
    sfx.play();
    if (def.damage) sfx.hit();
    if (def.block) sfx.block();
  }
  paint();
}

function handleAction(action, el) {
  const index = el.dataset.index !== undefined ? Number(el.dataset.index) : -1;
  switch (action) {
    case 'start':
      run.screen = 'map';
      sfx.stamp();
      break;
    case 'restart':
      run = createRun(Math.floor(Math.random() * 1e9));
      break;
    case 'deck':
      run.deckView = true;
      break;
    case 'deck-close':
      run.deckView = false;
      break;
    case 'mute':
      setMuted(!isMuted());
      break;
    case 'node': {
      const nodeId = Number(el.dataset.id);
      enterNode(run, nodeId);
      sfx.stamp();
      if (run.screen === 'combat-pending') beginNodeCombat();
      break;
    }
    case 'card':
      tryPlayCard(index);
      return;
    case 'foe': {
      const c = run.combat;
      if (c && c.selected >= 0) {
        const def = cardDef(c.hand[c.selected]);
        if (playCard(run, c.selected, index)) {
          sfx.play();
          if (def.damage) sfx.hit();
        }
      }
      break;
    }
    case 'endturn': {
      const hpBefore = run.hp;
      endTurn(run);
      sfx.turn();
      if (run.hp < hpBefore) sfx.hurt();
      break;
    }
    case 'combat-done':
      afterCombat();
      break;
    case 'reward-card': {
      const card = run.reward.cards[index];
      if (card) run.deck.push(card);
      sfx.stamp();
      completeNode(run);
      break;
    }
    case 'reward-skip':
      completeNode(run);
      break;
    case 'buy-card': {
      const offer = run.shop.cards[index];
      if (offer && !offer.sold && run.gold >= offer.price) {
        run.gold -= offer.price;
        offer.sold = true;
        run.deck.push(offer.card);
        sfx.coin();
      }
      break;
    }
    case 'buy-relic': {
      const offer = run.shop.relic;
      if (offer && !offer.sold && run.gold >= offer.price) {
        run.gold -= offer.price;
        offer.sold = true;
        run.relics.push(offer.id);
        sfx.stamp();
      }
      break;
    }
    case 'buy-remove':
      if (!run.shop.removed && run.gold >= run.shop.removePrice) run.upgradeMode = true;
      break;
    case 'remove-card':
      if (run.gold >= run.shop.removePrice) {
        run.gold -= run.shop.removePrice;
        run.deck.splice(index, 1);
        run.shop.removed = true;
        run.upgradeMode = false;
        sfx.stamp();
      }
      break;
    case 'buy-heal':
      if (!run.shop.healed && run.gold >= run.shop.healPrice) {
        run.gold -= run.shop.healPrice;
        run.shop.healed = true;
        heal(run, 12);
        sfx.coin();
      }
      break;
    case 'rest-heal':
      heal(run, Math.round(run.maxHp * 0.3));
      sfx.coin();
      completeNode(run);
      break;
    case 'rest-upgrade':
      run.upgradeMode = true;
      break;
    case 'rest-back':
      run.upgradeMode = false;
      break;
    case 'upgrade-card':
      if (run.deck[index] && !run.deck[index].up) {
        run.deck[index].up = true;
        sfx.stamp();
        completeNode(run);
      }
      break;
    case 'event-choice':
      applyEventChoice(run, index);
      sfx.coin();
      break;
    case 'leave':
      completeNode(run);
      break;
    default:
      return;
  }
  paint();
}

root.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  if (el.disabled) return;
  handleAction(el.dataset.action, el);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'd' || event.key === 'D') {
    run.deckView = !run.deckView;
    paint();
    return;
  }
  if (event.key === 'm' || event.key === 'M') {
    setMuted(!isMuted());
    return;
  }
  if (run.deckView) return;
  if (run.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    run.screen = 'map';
    paint();
    return;
  }
  if (run.screen === 'map') {
    const reachable = reachableNodes(run.route, run.currentNodeId);
    if (!reachable.length) return;
    let idx = reachable.findIndex((n) => n.id === run.selectedNodeId);
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') idx = (idx + 1) % reachable.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') idx = (idx - 1 + reachable.length) % reachable.length;
    else if (event.key === 'Enter' && idx >= 0) {
      enterNode(run, reachable[idx].id);
      if (run.screen === 'combat-pending') beginNodeCombat();
      paint();
      return;
    } else return;
    run.selectedNodeId = reachable[idx].id;
    paint();
    return;
  }
  if (run.screen === 'combat') {
    if (event.key === 'e' || event.key === 'E') {
      const hpBefore = run.hp;
      endTurn(run);
      if (run.hp < hpBefore) sfx.hurt();
      paint();
      return;
    }
    const num = Number(event.key);
    if (num >= 1 && num <= 8) tryPlayCard(num - 1);
  }
});

paint();
