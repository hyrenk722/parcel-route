// Deterministic screenshot scenes (?shot=1..4). Each scene builds a real
// run state through the same functions play uses, then render() paints it.

import { createRun, enterNode, makeReward, heal } from './state.js';
import { startCombat } from './combat.js';
import { makeCard } from './cards.js';
import { nodeById } from './mapgen.js';

function walkToRow(run, targetRow) {
  let guard = 0;
  while (guard++ < 40) {
    const current = run.currentNodeId !== null ? nodeById(run.route, run.currentNodeId) : null;
    const row = current ? current.row : -1;
    if (row >= targetRow) break;
    const nextRow = run.route.rows[row + 1];
    const pick = nextRow[0];
    pick.done = true;
    run.currentNodeId = pick.id;
    run.visited.push(pick.id);
  }
}

export function stageShot(n) {
  const run = createRun(20261212);
  run.relics = ['brassbell', 'thermos', 'sparestring'];
  run.gold = 86;
  run.deck.push(makeCard('heavybox'), makeCard('fragile'), makeCard('shortcut'), makeCard('bigstamp', true), makeCard('raincoat'));

  if (n === 1) {
    walkToRow(run, 4);
    const node = nodeById(run.route, run.currentNodeId);
    node.kind = 'battle';
    run.hp = 54;
    startCombat(run, 'battle', 4);
    const combat = run.combat;
    combat.turn = 3;
    combat.foes = [
      { defId: 'dog', hp: 19, maxHp: 34, block: 0, statuses: { fragile: 2, tired: 0, muscle: 0, stunned: 0 }, intent: { kind: 'attack', value: 7, label: 'Bite' }, summoned: false, enraged: false },
      { defId: 'raincloud', hp: 24, maxHp: 29, block: 5, statuses: { fragile: 0, tired: 0, muscle: 0, stunned: 0 }, intent: { kind: 'attack', value: 5, status: 'soaked', statusValue: 1, label: 'Drip & Soak' }, summoned: false, enraged: false },
    ];
    combat.block = 8;
    combat.energy = 2;
    combat.hand = [makeCard('bigstamp', true), makeCard('wrap'), makeCard('heavybox'), makeCard('express'), makeCard('raincoat')];
    combat.drawPile = combat.drawPile.slice(0, 7);
    combat.discard = [makeCard('toss'), makeCard('toss'), makeCard('detour'), makeCard('wrap')];
    combat.log = ['Grumpy Dog: Bite — you take 0. Block held!', 'Played Fragile! — the dog takes 50% more damage.'];
    run.screen = 'combat';
    return run;
  }

  if (n === 2) {
    walkToRow(run, 3);
    run.hp = 61;
    run.screen = 'map';
    return run;
  }

  if (n === 3) {
    walkToRow(run, 5);
    run.hp = 47;
    run.reward = {
      tier: 'battle', gold: 18, relic: null, taken: false,
      cards: [makeCard('aerialdrop'), makeCard('musclememory'), makeCard('coffeesip')],
    };
    run.screen = 'reward';
    return run;
  }

  walkToRow(run, 11);
  const node = nodeById(run.route, run.currentNodeId);
  node.kind = 'boss';
  run.route.rows.flat().forEach((nd) => { if (nd.row < 12) nd.done = true; });
  run.currentNodeId = run.route.bossId;
  run.hp = 38;
  run.relics = ['brassbell', 'thermos', 'sparestring', 'goldpostmark', 'rainboots'];
  startCombat(run, 'boss', 12);
  const c = run.combat;
  c.turn = 4;
  c.foes[0].intent = { kind: 'attack', value: 8, status: 'soaked', statusValue: 2, label: 'Downpour' };
  c.foes.push({ defId: 'raincloud', hp: 18, maxHp: 26, block: 0, statuses: { fragile: 0, tired: 0, muscle: 0, stunned: 0 }, intent: { kind: 'attack', value: 5, status: 'soaked', statusValue: 1, label: 'Drip & Soak' }, summoned: true, enraged: false });
  c.foes[0].hp = 64;
  c.foes[0].enraged = true;
  c.foes[0].statuses.muscle = 3;
  c.foes[0].statuses.fragile = 1;
  c.block = 11;
  c.energy = 3;
  c.statuses.muscle = 2;
  c.hand = [makeCard('heavybox', true), makeCard('vanhorn'), makeCard('bubblewrap'), makeCard('rushhour'), makeCard('doublestamp')];
  c.drawPile = c.drawPile.slice(0, 6);
  c.discard = [makeCard('toss'), makeCard('wrap'), makeCard('fragile'), makeCard('express'), makeCard('detour')];
  c.log = ['The Storm Front gathers strength!', 'Played Big Stamp + — 21 damage through the rain.'];
  run.screen = 'combat';
  return run;
}
