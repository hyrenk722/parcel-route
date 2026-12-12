// Route generation: a branching map of rooms across three districts,
// ending at the Final Address where the run is decided.

export const NODE_KINDS = {
  battle: { icon: '⚔️', label: 'Battle' },
  elite: { icon: '💀', label: 'Elite' },
  shop: { icon: '🏪', label: 'Post Office' },
  rest: { icon: '🍵', label: 'Tea Stall' },
  event: { icon: '❓', label: 'Lost Parcel' },
  boss: { icon: '🏠', label: 'Final Address' },
  start: { icon: '📍', label: 'Depot' },
};

const DISTRICTS = ['Old Town', 'Riverside', 'Storm Hill'];
const ROWS_PER_DISTRICT = 4;

export function generateRoute(rng) {
  const rows = [];
  let id = 0;
  const totalRows = DISTRICTS.length * ROWS_PER_DISTRICT;
  for (let r = 0; r < totalRows; r++) {
    const width = r === 0 ? 2 : rng.int(2, 3);
    const row = [];
    for (let c = 0; c < width; c++) {
      row.push({ id: id++, row: r, col: c, kind: pickKind(rng, r, totalRows), next: [], done: false });
    }
    rows.push(row);
  }
  const boss = { id: id++, row: totalRows, col: 0, kind: 'boss', next: [], done: false };
  rows.push([boss]);

  for (let r = 0; r < rows.length - 1; r++) {
    const here = rows[r];
    const there = rows[r + 1];
    for (const node of here) {
      const targets = new Set();
      const nearest = Math.min(there.length - 1, Math.round((node.col / Math.max(1, here.length - 1 || 1)) * (there.length - 1)));
      targets.add(there[nearest].id);
      if (rng.chance(0.55)) targets.add(rng.pick(there).id);
      node.next = [...targets];
    }
    for (const target of there) {
      if (!here.some((n) => n.next.includes(target.id))) {
        rng.pick(here).next.push(target.id);
      }
    }
  }
  return { rows, bossId: boss.id, totalRows };
}

function pickKind(rng, row, totalRows) {
  if (row === 0) return 'battle';
  if (row === totalRows - 1) return rng.chance(0.5) ? 'rest' : 'battle';
  const roll = rng.next();
  if (roll < 0.48) return 'battle';
  if (roll < 0.60) return 'event';
  if (roll < 0.72) return 'shop';
  if (roll < 0.84) return 'rest';
  return 'elite';
}

export function nodeById(route, id) {
  for (const row of route.rows) {
    for (const node of row) if (node.id === id) return node;
  }
  return null;
}

export function reachableNodes(route, currentId) {
  if (currentId === null || currentId === undefined) return route.rows[0];
  const current = nodeById(route, currentId);
  if (!current) return [];
  return current.next.map((id) => nodeById(route, id)).filter(Boolean);
}

export function districtName(row) {
  const idx = Math.min(DISTRICTS.length - 1, Math.floor(row / ROWS_PER_DISTRICT));
  return DISTRICTS[idx];
}

export function routeProgress(route, currentId) {
  const total = route.rows.flat().length;
  const done = route.rows.flat().filter((n) => n.done).length;
  return { done, total, currentId };
}
