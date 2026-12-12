// Screens for Parcel Route. render(run) paints the whole stage from state;
// main.js wires clicks and keys to the data-action hooks used here.

import { cardDef } from './cards.js';
import { FOE_DEFS, intentText } from './foes.js';
import { NODE_KINDS, districtName, nodeById, reachableNodes } from './mapgen.js';
import { RELICS, deckSummary } from './state.js';
import { cardCost, canPlay, livingFoes } from './combat.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function render(run, root) {
  let html = '';
  if (run.screen === 'title') html = titleScreen(run);
  else if (run.screen === 'map') html = mapScreen(run);
  else if (run.screen === 'combat' || run.screen === 'combat-pending') html = combatScreen(run);
  else if (run.screen === 'reward') html = rewardScreen(run);
  else if (run.screen === 'shop') html = shopScreen(run);
  else if (run.screen === 'rest') html = restScreen(run);
  else if (run.screen === 'event') html = eventScreen(run);
  else if (run.screen === 'victory') html = endScreen(run, true);
  else if (run.screen === 'defeat') html = endScreen(run, false);
  if (run.deckView) html += deckOverlay(run);
  root.innerHTML = html;
}

function topBar(run, extra = '') {
  const node = run.currentNodeId !== null ? nodeById(run.route, run.currentNodeId) : null;
  const where = node ? `${districtName(node.row)} · Stop ${node.row + 1}` : 'The Depot';
  const relics = run.relics.map((id) => `<span class="relic" title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${RELICS[id].art}</span>`).join('');
  return `<header class="topbar">
    <div class="brand">✉️ PARCEL ROUTE</div>
    <div class="hpwrap"><span class="hplabel">❤️ ${run.hp}/${run.maxHp}</span>
      <span class="hpbar"><span style="width:${Math.max(0, (run.hp / run.maxHp) * 100)}%"></span></span></div>
    <div class="gold">🪙 ${run.gold}</div>
    <div class="where">${esc(where)}</div>
    <div class="relics">${relics}</div>
    ${extra}
    <button class="smallbtn" data-action="deck">Deck (${run.deck.length})</button>
    <button class="smallbtn" data-action="mute">🔊</button>
  </header>`;
}

function titleScreen(run) {
  return `<div class="screen title-screen">
    <div class="title-sky">☁️ ☁️ ⛈️</div>
    <h1 class="game-title">PARCEL ROUTE</h1>
    <p class="tagline">Deliver the last letter before the storm.</p>
    <div class="courier-hero">🚴<span class="hero-parcel">📦</span></div>
    <div class="howto">
      <p><b>A roguelike deckbuilder.</b> You are the courier. Cross three districts on the route map, build your deck card by card, and reach the <b>Final Address</b> where the Storm Front waits.</p>
      <p>Each turn you have <b>3 Energy</b> and draw 5 cards. Foes show their <b>intent</b> — plan around it. Win battles to draft new cards, buy stamps at the Post Office, rest at Tea Stalls, and open Lost Parcels. If your HP hits zero, the route ends.</p>
      <p class="keys">Mouse: click a card, then a foe. Keys: <b>1–8</b> play cards · <b>E</b> end turn · <b>D</b> deck · <b>M</b> mute · <b>← → Enter</b> on the map.</p>
    </div>
    <button class="bigbtn" data-action="start">▶ Start the Route</button>
    <p class="seedline">Run seed ${run.seed} · Deck of ${run.deck.length} · HP ${run.maxHp}</p>
  </div>`;
}

export function routeStrip(run) {
  const rows = run.route.rows.slice().reverse();
  const items = rows.map((row) => {
    const dots = row.map((node) => {
      const isCurrent = node.id === run.currentNodeId;
      const cls = ['route-dot', node.done ? 'done' : '', isCurrent ? 'current' : '', node.kind === 'boss' ? 'boss' : ''].join(' ');
      return `<span class="${cls}" title="${NODE_KINDS[node.kind].label}">${NODE_KINDS[node.kind].icon}</span>`;
    }).join('');
    return `<div class="route-row">${dots}</div>`;
  }).join('<div class="route-link"></div>');
  return `<aside class="route-strip">
    <div class="route-head">🗺️ THE ROUTE</div>
    <div class="route-final">★ FINAL ADDRESS</div>
    ${items}
    <div class="route-start">📍 DEPOT</div>
  </aside>`;
}

function mapScreen(run) {
  const reachable = reachableNodes(run.route, run.currentNodeId);
  const reachIds = new Set(reachable.map((n) => n.id));
  const rows = run.route.rows;
  const W = 820, H = 692;
  const pos = (node) => {
    const rowCount = rows[node.row].length;
    const x = W / 2 + (node.col - (rowCount - 1) / 2) * 200;
    const y = H - 46 - (node.row / (rows.length - 1)) * (H - 140);
    return { x, y };
  };
  let lines = '';
  for (const row of rows) for (const node of row) {
    const a = pos(node);
    for (const nextId of node.next) {
      const target = nodeById(run.route, nextId);
      if (!target) continue;
      const b = pos(target);
      const active = node.id === run.currentNodeId || (run.currentNodeId === null && node.row === 0);
      lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-line ${node.done ? 'walked' : ''} ${active ? 'active' : ''}"/>`;
    }
  }
  let nodes = '';
  for (const row of rows) for (const node of row) {
    const p = pos(node);
    const kind = NODE_KINDS[node.kind];
    const isReach = reachIds.has(node.id);
    const isCurrent = node.id === run.currentNodeId;
    const cls = ['map-node', node.kind, node.done ? 'done' : '', isReach ? 'reach' : '', isCurrent ? 'current' : '', run.selectedNodeId === node.id ? 'selected' : ''].join(' ');
    nodes += `<button class="${cls}" style="left:${p.x}px;top:${p.y}px" ${isReach ? `data-action="node" data-id="${node.id}"` : 'disabled'} title="${kind.label}">
      <span class="node-icon">${node.done ? '✓' : kind.icon}</span>
      ${node.kind === 'boss' ? '<span class="node-label">FINAL ADDRESS</span>' : ''}</button>`;
  }
  const district = run.currentNodeId !== null ? districtName(nodeById(run.route, run.currentNodeId).row) : 'Old Town';
  return `<div class="screen map-screen">${topBar(run)}
    <div class="map-main">
      <div class="map-board">
        <svg class="map-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${lines}</svg>
        ${nodes}
        <div class="map-boss-label">⛈️ The Storm Front waits at the Final Address</div>
      </div>
      <aside class="map-side">
        <h2>Choose your next stop</h2>
        <p>District: <b>${esc(district)}</b></p>
        <p>Glowing stops are reachable. Battles draft cards, Elites pay in stamps, Tea Stalls mend you, and every road ends at the Final Address.</p>
        <div class="legend">
          ${Object.entries(NODE_KINDS).filter(([k]) => k !== 'start').map(([, v]) => `<div>${v.icon} ${v.label}</div>`).join('')}
        </div>
        <p class="map-hint">Click a glowing stop, or use ← → and Enter.</p>
      </aside>
    </div></div>`;
}

function cardHtml(run, card, opts = {}) {
  const def = cardDef(card);
  const cost = opts.costOverride !== undefined ? opts.costOverride : def.cost;
  const cls = ['card', def.kind, def.rarity, opts.selected ? 'selected' : '', opts.disabled ? 'disabled' : '', opts.big ? 'big' : ''].join(' ');
  const action = opts.action ? `data-action="${opts.action}" ${opts.index !== undefined ? `data-index="${opts.index}"` : ''}` : '';
  return `<div class="${cls}" ${action}>
    <div class="card-cost">${cost}</div>
    <div class="card-name">${esc(def.name)}${card.up ? ' +' : ''}</div>
    <div class="card-art">${def.art}</div>
    <div class="card-kind">${def.kind.toUpperCase()} · ${def.rarity.toUpperCase()}</div>
    <div class="card-text">${esc(def.text)}</div>
  </div>`;
}

function foeHtml(run, foe, index) {
  const def = FOE_DEFS[foe.defId];
  const dead = foe.hp <= 0;
  const targeting = run.combat.selected >= 0;
  const statuses = [];
  if (foe.statuses.fragile) statuses.push(`<span class="chip fragile">Fragile ${foe.statuses.fragile}</span>`);
  if (foe.statuses.tired) statuses.push(`<span class="chip tired">Tired ${foe.statuses.tired}</span>`);
  if (foe.statuses.muscle) statuses.push(`<span class="chip muscle">Muscle ${foe.statuses.muscle}</span>`);
  if (foe.statuses.stunned) statuses.push(`<span class="chip stunned">Stunned</span>`);
  if (foe.block) statuses.push(`<span class="chip block">🛡 ${foe.block}</span>`);
  const intentCls = foe.intent && foe.intent.kind === 'attack' ? 'intent attack' : 'intent';
  return `<div class="foe ${dead ? 'dead' : ''} ${targeting && !dead ? 'targetable' : ''}" data-action="foe" data-index="${index}">
    ${dead ? '<div class="intent gone">Beaten!</div>' : `<div class="${intentCls}">${esc(intentText(foe.intent))}</div>`}
    <div class="foe-art">${def.art}</div>
    <div class="foe-name">${esc(def.name)}</div>
    <div class="foe-hpbar"><span style="width:${Math.max(0, (foe.hp / foe.maxHp) * 100)}%"></span></div>
    <div class="foe-hp">❤️ ${foe.hp}/${foe.maxHp}</div>
    <div class="chips">${statuses.join('')}</div>
  </div>`;
}

function combatScreen(run) {
  const c = run.combat;
  if (!c) return `<div class="screen">${topBar(run)}<p class="center-note">Setting out…</p></div>`;
  const playerStatuses = [];
  if (c.statuses.muscle) playerStatuses.push(`<span class="chip muscle">💪 Muscle ${c.statuses.muscle}</span>`);
  if (c.statuses.tired) playerStatuses.push(`<span class="chip tired">🥱 Tired ${c.statuses.tired}</span>`);
  if (c.statuses.soaked) playerStatuses.push(`<span class="chip soaked">💧 Soaked ${c.statuses.soaked}</span>`);
  if (c.drawPerTurn) playerStatuses.push(`<span class="chip">📖 +${c.drawPerTurn} draw</span>`);
  const energyPips = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="pip ${i < c.energy ? 'on' : ''}">✉️</span>`).join('');
  const hand = c.hand.map((card, i) => cardHtml(run, card, {
    action: 'card', index: i,
    selected: c.selected === i,
    disabled: !canPlay(run, i),
    costOverride: cardCost(run, card),
  })).join('');
  const log = c.log.map((line) => `<div>${esc(line)}</div>`).join('');
  const over = c.over
    ? `<div class="combat-over">${c.won ? '🎉 Route clear!' : '💥 The route ends here.'}
        <button class="bigbtn" data-action="combat-done">${c.won ? 'Collect & continue' : 'See the run summary'}</button></div>`
    : '';
  return `<div class="screen combat-screen">${topBar(run)}
    <div class="combat-main">
      <section class="player-panel">
        <div class="player-art">🚴</div>
        <div class="player-name">You, the Courier</div>
        <div class="player-hp">❤️ ${run.hp}/${run.maxHp}</div>
        <div class="player-block">🛡️ Block ${c.block}</div>
        <div class="energy-box">
          <div class="energy-label">ENERGY</div>
          <div class="energy-num">${c.energy}<span>/${c.maxEnergy}</span></div>
          <div class="pips">${energyPips}</div>
        </div>
        <div class="chips">${playerStatuses.join('')}</div>
        <div class="turn-line">Turn ${c.turn} · ${c.tier === 'boss' ? 'FINAL ADDRESS' : c.tier === 'elite' ? 'ELITE STOP' : 'Route battle'}</div>
        <div class="satchel">🎒 Satchel: ${run.deck.length} cards<br>Draw pile ${c.drawPile.length} · Discard ${c.discard.length}</div>
        <div class="player-tip">Block the big hits. Spend Energy before ending the turn.</div>
      </section>
      <section class="foes-row"><div class="scenery">🏠 🌳 🏡 🚏 🌳 🏠</div><div class="road"></div>${c.foes.map((foe, i) => foeHtml(run, foe, i)).join('')}</section>
      ${routeStrip(run)}
    </div>
    <div class="combat-log">${log}</div>
    <div class="hand-row">
      <div class="pile"><div class="pile-art">🂠</div><div>DECK</div><b>${c.drawPile.length}</b></div>
      <div class="hand">${hand || '<div class="empty-hand">No cards in hand</div>'}</div>
      <div class="pile"><div class="pile-art">🗑️</div><div>DISCARD</div><b>${c.discard.length}</b></div>
      <button class="endturn" data-action="endturn" ${c.over ? 'disabled' : ''}>END<br>TURN<br><span>E</span></button>
    </div>
    ${c.selected >= 0 ? '<div class="target-hint">Choose a foe for this card — or press the card again to cancel.</div>' : ''}
    ${over}
  </div>`;
}

function rewardScreen(run) {
  const r = run.reward;
  const cards = r.cards.map((card, i) => cardHtml(run, card, { action: 'reward-card', index: i, big: true })).join('');
  return `<div class="screen reward-screen">${topBar(run)}
    <h2 class="screen-title">🎉 Delivery made! Choose a card for your deck</h2>
    <p class="reward-gold">🪙 +${r.gold} gold${r.relic ? ` · New stamp: ${RELICS[r.relic].art} <b>${esc(RELICS[r.relic].name)}</b> — ${esc(RELICS[r.relic].text)}` : ''}</p>
    <div class="choice-row">${cards}</div>
    <button class="bigbtn ghost" data-action="reward-skip">Skip — keep the deck lean</button>
    <p class="hint">Your deck now holds ${run.deck.length} cards. A lean deck draws its best cards more often.</p>
  </div>`;
}

function shopScreen(run) {
  const shop = run.shop;
  const cards = shop.cards.map((offer, i) => `
    <div class="shop-slot">${cardHtml(run, offer.card, { big: true })}
      <button class="buybtn" data-action="buy-card" data-index="${i}" ${offer.sold || run.gold < offer.price ? 'disabled' : ''}>${offer.sold ? 'Sold' : `🪙 ${offer.price}`}</button></div>`).join('');
  const relicHtml = shop.relic ? `<div class="shop-relic">
      <div class="relic-art">${RELICS[shop.relic.id].art}</div>
      <b>${esc(RELICS[shop.relic.id].name)}</b><p>${esc(RELICS[shop.relic.id].text)}</p>
      <button class="buybtn" data-action="buy-relic" ${shop.relic.sold || run.gold < shop.relic.price ? 'disabled' : ''}>${shop.relic.sold ? 'Sold' : `🪙 ${shop.relic.price}`}</button></div>` : '';
  return `<div class="screen shop-screen">${topBar(run)}
    <h2 class="screen-title">🏪 The Post Office</h2>
    <div class="choice-row">${cards}${relicHtml}</div>
    <div class="shop-services">
      <button class="bigbtn ghost" data-action="buy-remove" ${shop.removed || run.gold < shop.removePrice ? 'disabled' : ''}>✂️ Remove a card — 🪙 ${shop.removePrice}</button>
      <button class="bigbtn ghost" data-action="buy-heal" ${shop.healed || run.gold < shop.healPrice ? 'disabled' : ''}>🍵 Heal 12 HP — 🪙 ${shop.healPrice}</button>
      <button class="bigbtn" data-action="leave">Back to the route →</button>
    </div>
    ${run.upgradeMode ? removePicker(run) : ''}
  </div>`;
}

function removePicker(run) {
  const items = run.deck.map((card, i) => `<button class="deck-chip" data-action="remove-card" data-index="${i}">${cardDef(card).art} ${esc(cardDef(card).name)}${card.up ? ' +' : ''}</button>`).join('');
  return `<div class="picker"><h3>Choose a card to remove forever</h3><div class="deck-chips">${items}</div></div>`;
}

function restScreen(run) {
  const healAmount = Math.round(run.maxHp * 0.3);
  let body = '';
  if (run.upgradeMode) {
    const items = run.deck.map((card, i) => card.up
      ? `<div class="deck-chip done">${cardDef(card).art} ${esc(cardDef(card).name)} +</div>`
      : `<button class="deck-chip" data-action="upgrade-card" data-index="${i}">${cardDef(card).art} ${esc(cardDef(card).name)}</button>`).join('');
    body = `<h3>Stamp an upgrade on one card</h3><div class="deck-chips">${items}</div>
      <button class="bigbtn ghost" data-action="rest-back">← Back</button>`;
  } else {
    body = `<div class="choice-row">
      <button class="rest-choice" data-action="rest-heal"><span class="rest-art">🍵</span><b>Drink & rest</b><span>Heal ${healAmount} HP</span></button>
      <button class="rest-choice" data-action="rest-upgrade"><span class="rest-art">🔖</span><b>Stamp an upgrade</b><span>Improve one card forever</span></button>
    </div>`;
  }
  return `<div class="screen rest-screen">${topBar(run)}
    <h2 class="screen-title">🍵 Tea Stall</h2>
    <p class="hint">A quiet bench, hot tea, and a moment to breathe before the next district.</p>
    ${body}
  </div>`;
}

function eventScreen(run) {
  const event = run.event;
  const choices = event.resolved
    ? `<p class="event-resolved">${esc(event.resolved)}</p><button class="bigbtn" data-action="leave">Back to the route →</button>`
    : event.choices.map((choice, i) => `<button class="event-choice" data-action="event-choice" data-index="${i}">${esc(choice.label)}</button>`).join('');
  return `<div class="screen event-screen">${topBar(run)}
    <div class="event-art">${event.art}</div>
    <h2 class="screen-title">${esc(event.title)}</h2>
    <p class="event-text">${esc(event.text)}</p>
    <div class="event-choices">${choices}</div>
  </div>`;
}

function endScreen(run, won) {
  const minutes = Math.max(1, Math.round((Date.now() - run.stats.startedAt) / 60000));
  return `<div class="screen end-screen ${won ? 'won' : 'lost'}">${topBar(run)}
    <div class="end-art">${won ? '🏠✉️🎉' : '🌧️📦💧'}</div>
    <h2 class="screen-title">${won ? 'Delivered! The last letter is home.' : 'The storm took the route.'}</h2>
    <p class="event-text">${won
      ? 'Through dog, rain, mud and the Storm Front itself — the Final Address has its letter. The skies clear over the route.'
      : 'Your satchel is soaked and the road is closed. But every route teaches the next courier where the puddles hide.'}</p>
    <div class="stats-grid">
      <div><b>${run.stats.battles}</b><span>battles won</span></div>
      <div><b>${run.stats.elites}</b><span>elites beaten</span></div>
      <div><b>${run.deck.length}</b><span>cards in deck</span></div>
      <div><b>${run.relics.length}</b><span>stamps collected</span></div>
      <div><b>${run.stats.cardsPlayed}</b><span>cards played</span></div>
      <div><b>${run.stats.damageDealt}</b><span>damage dealt</span></div>
      <div><b>${run.gold}</b><span>gold left</span></div>
      <div><b>${minutes} min</b><span>route time</span></div>
    </div>
    <button class="bigbtn" data-action="restart">▶ New route (new seed)</button>
  </div>`;
}

function deckOverlay(run) {
  const groups = deckSummary(run);
  const items = groups.map(({ key, count }) => {
    const up = key.endsWith('+');
    const card = { id: up ? key.slice(0, -1) : key, up };
    return `<div class="deck-entry">${cardHtml(run, card, {})}<div class="deck-count">×${count}</div></div>`;
  }).join('');
  return `<div class="overlay" data-action="deck-close">
    <div class="overlay-box">
      <h3>Your deck — ${run.deck.length} cards</h3>
      <div class="deck-grid">${items}</div>
      <button class="bigbtn" data-action="deck-close">Close (D)</button>
    </div></div>`;
}

export { cardHtml, foeHtml, livingFoes };
