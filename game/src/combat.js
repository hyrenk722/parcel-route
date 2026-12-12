// Combat: turns, energy, intents and statuses. Pure state transitions —
// render.js draws the result, audio.js plays the noises combat reports.

import { cardDef } from './cards.js';
import { FOE_DEFS, rollEncounter, rollIntent } from './foes.js';
import { hasRelic, heal } from './state.js';

export function startCombat(run, tier, rowIndex) {
  const foeIds = rollEncounter(run.rng, tier, rowIndex);
  const foes = foeIds.map((defId) => {
    const def = FOE_DEFS[defId];
    const scale = defId === 'stormfront' ? 1 : 1 + rowIndex * 0.04;
    const hp = Math.round(def.hp * scale);
    return {
      defId, hp, maxHp: hp, block: 0,
      statuses: { fragile: 0, tired: 0, muscle: 0, stunned: 0 },
      intent: null, summoned: false, enraged: false,
    };
  });
  run.combat = {
    tier,
    foes,
    turn: 0,
    energy: 3,
    maxEnergy: 3,
    block: hasRelic(run, 'sparestring') ? 6 : 0,
    statuses: { muscle: hasRelic(run, 'goldpostmark') ? 1 : 0, tired: 0, soaked: 0 },
    drawPerTurn: 0,
    discount: 0,
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [],
    discard: [],
    exhaustPile: [],
    selected: -1,
    log: [],
    over: false,
    won: false,
    lastHit: null,
  };
  for (const foe of run.combat.foes) foe.intent = rollIntent(run.rng, foe);
  beginPlayerTurn(run, true);
  pushLog(run, tier === 'boss' ? 'The Storm Front blocks the Final Address!' : 'Trouble on the route!');
}

export function pushLog(run, line) {
  run.combat.log.unshift(line);
  run.combat.log = run.combat.log.slice(0, 5);
}

export function drawCards(run, count) {
  const c = run.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 8) return;
    if (!c.drawPile.length) {
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
      if (!c.drawPile.length) return;
    }
    c.hand.push(c.drawPile.pop());
  }
}

export function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn += 1;
  c.block = first && hasRelic(run, 'sparestring') ? c.block : 0;
  let energy = c.maxEnergy;
  if (c.statuses.soaked > 0 && !hasRelic(run, 'rainboots')) {
    energy = Math.max(1, energy - 1);
    c.statuses.soaked -= 1;
  }
  if (first && hasRelic(run, 'brassbell')) energy += 1;
  c.energy = energy;
  c.discount = 0;
  let draw = 5 + c.drawPerTurn;
  if (first && hasRelic(run, 'bigsatchel')) draw += 1;
  drawCards(run, draw);
  c.selected = -1;
}

export function cardCost(run, card) {
  const def = cardDef(card);
  return Math.max(0, def.cost - (run.combat ? run.combat.discount : 0));
}

export function canPlay(run, handIndex) {
  const c = run.combat;
  if (!c || c.over) return false;
  const card = c.hand[handIndex];
  if (!card) return false;
  return cardCost(run, card) <= c.energy;
}

export function needsTarget(run, handIndex) {
  const card = run.combat.hand[handIndex];
  return cardDef(card).target === 'foe' && livingFoes(run).length > 1;
}

export function livingFoes(run) {
  return run.combat.foes.filter((f) => f.hp > 0);
}

export function playCard(run, handIndex, foeIndex = -1) {
  const c = run.combat;
  if (!canPlay(run, handIndex)) return false;
  const card = c.hand[handIndex];
  const def = cardDef(card);
  c.energy -= cardCost(run, card);
  c.discount = 0;
  c.hand.splice(handIndex, 1);
  c.selected = -1;
  run.stats.cardsPlayed += 1;

  const targets = def.target === 'all'
    ? livingFoes(run)
    : def.target === 'foe'
      ? [foeIndex >= 0 ? c.foes[foeIndex] : livingFoes(run)[0]]
      : [];

  if (def.damage) {
    for (const foe of targets) {
      if (!foe || foe.hp <= 0) continue;
      let dmg = def.damage + c.statuses.muscle;
      if (def.bonusVsAttack && foe.intent && foe.intent.kind === 'attack') dmg += def.bonusVsAttack;
      if (c.statuses.tired > 0) dmg = Math.floor(dmg * 0.75);
      const hits = def.hits || 1;
      for (let h = 0; h < hits; h++) dealDamageToFoe(run, foe, dmg);
    }
  }
  for (const foe of targets) {
    if (!foe || foe.hp <= 0) continue;
    if (def.fragile) foe.statuses.fragile += def.fragile;
    if (def.tired) foe.statuses.tired += def.tired;
    if (def.stun) foe.statuses.stunned += def.stun;
  }
  if (def.block) c.block += def.block;
  if (def.energy) c.energy += def.energy;
  if (def.draw) drawCards(run, def.draw);
  if (def.heal) heal(run, def.heal);
  if (def.gold) run.gold += def.gold;
  if (def.muscle) c.statuses.muscle += def.muscle;
  if (def.drawPerTurn) c.drawPerTurn += def.drawPerTurn;
  if (def.discount) c.discount += def.discount;
  if (def.cleanse) { c.statuses.soaked = 0; c.statuses.tired = 0; }

  pushLog(run, `Played ${def.name}.`);
  if (def.exhaust || def.kind === 'power') c.exhaustPile.push(card);
  else c.discard.push(card);

  checkCombatEnd(run);
  return true;
}

export function dealDamageToFoe(run, foe, rawDamage) {
  let dmg = rawDamage;
  if (foe.statuses.fragile > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(foe.block, dmg);
  foe.block -= blocked;
  const dealt = dmg - blocked;
  foe.hp = Math.max(0, foe.hp - dealt);
  run.stats.damageDealt += dealt;
  run.combat.lastHit = { foe: run.combat.foes.indexOf(foe), amount: dealt, at: Date.now() };
  if (foe.defId === 'stormfront' && !foe.enraged && foe.hp > 0 && foe.hp <= foe.maxHp / 2) {
    foe.enraged = true;
    foe.statuses.muscle += 3;
    pushLog(run, 'The Storm Front gathers strength!');
  }
  if (foe.hp <= 0) pushLog(run, `${FOE_DEFS[foe.defId].name} is beaten!`);
  return dealt;
}

export function dealDamageToPlayer(run, rawDamage) {
  const c = run.combat;
  const blocked = Math.min(c.block, rawDamage);
  c.block -= blocked;
  const dealt = rawDamage - blocked;
  run.hp = Math.max(0, run.hp - dealt);
  return dealt;
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  c.discard.push(...c.hand);
  c.hand = [];
  c.selected = -1;
  for (const foe of c.foes) {
    if (foe.hp <= 0) continue;
    foe.block = 0;
    if (foe.statuses.stunned > 0) {
      foe.statuses.stunned -= 1;
      pushLog(run, `${FOE_DEFS[foe.defId].name} is stunned and skips!`);
    } else {
      resolveIntent(run, foe);
    }
    if (foe.statuses.fragile > 0) foe.statuses.fragile -= 1;
    if (foe.statuses.tired > 0) foe.statuses.tired -= 1;
    foe.intent = foe.hp > 0 ? rollIntent(run.rng, foe) : null;
    if (run.hp <= 0) break;
  }
  if (c.statuses.tired > 0) c.statuses.tired -= 1;
  checkCombatEnd(run);
  if (!c.over) beginPlayerTurn(run);
}

export function resolveIntent(run, foe) {
  const c = run.combat;
  const intent = foe.intent;
  const name = FOE_DEFS[foe.defId].name;
  if (!intent) return;
  if (intent.kind === 'attack') {
    let dmg = intent.value + foe.statuses.muscle;
    if (foe.statuses.tired > 0) dmg = Math.floor(dmg * 0.75);
    const hits = intent.hits || 1;
    let total = 0;
    for (let h = 0; h < hits; h++) total += dealDamageToPlayer(run, dmg);
    if (intent.status === 'soaked' && !hasRelic(run, 'rainboots')) c.statuses.soaked += intent.statusValue || 1;
    pushLog(run, `${name}: ${intent.label} — you take ${total}.`);
  } else if (intent.kind === 'block') {
    foe.block += intent.value;
    pushLog(run, `${name}: ${intent.label} (+${intent.value} Block).`);
  } else if (intent.kind === 'buff') {
    foe.statuses.muscle += intent.value;
    pushLog(run, `${name}: ${intent.label} (+${intent.value} Muscle).`);
  } else if (intent.kind === 'debuff') {
    if (intent.status === 'tired') c.statuses.tired += intent.value;
    pushLog(run, `${name}: ${intent.label} — you are Tired.`);
  } else if (intent.kind === 'summon') {
    foe.summoned = true;
    const def = FOE_DEFS[intent.summon];
    const ally = {
      defId: intent.summon, hp: def.hp, maxHp: def.hp, block: 0,
      statuses: { fragile: 0, tired: 0, muscle: 0, stunned: 0 },
      intent: null, summoned: true, enraged: false,
    };
    ally.intent = rollIntent(run.rng, ally);
    c.foes.push(ally);
    pushLog(run, `${name} calls the rain!`);
  }
}

export function checkCombatEnd(run) {
  const c = run.combat;
  if (run.hp <= 0) {
    c.over = true;
    c.won = false;
    return;
  }
  if (livingFoes(run).length === 0) {
    c.over = true;
    c.won = true;
    run.stats.battles += 1;
    if (c.tier === 'elite') run.stats.elites += 1;
    if (hasRelic(run, 'thermos')) heal(run, 3);
  }
}
