// Run state: one descent from the surface to the Pressure Dark.
// A run is three acts; each act is a branching map of eight rows of rooms
// ending in a boss. Everything random flows from the run's seeded Rng, so
// the same seed always charts the same sea.

import { Rng } from './rng.js';
import { starterDeck, rewardPool, makeCard } from './cards.js';
import { ACTS } from './enemies.js';
import { RELICS } from './relics.js';

export const ROWS_PER_ACT = 8;

export function newRun(seedText) {
  const rng = new Rng(seedText);
  const run = {
    seedText,
    rng,
    screen: 'title',
    actIndex: 0,
    floor: 0, // rooms cleared across the whole run
    maxHp: 80,
    hp: 80,
    gold: 99,
    deck: starterDeck(),
    relics: [],
    map: null,
    currentNodeId: null,
    combat: null,
    pendingReward: null,
    shop: null,
    event: null,
    stats: { kills: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, elitesSlain: 0 },
    log: [],
  };
  run.map = generateMap(rng, 0);
  return run;
}

export function actOf(run) {
  return ACTS[run.actIndex];
}

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

export function gainRelic(run, id) {
  if (hasRelic(run, id)) return false;
  run.relics.push(id);
  if (id === 'coral-heart') {
    run.maxHp += 12;
    heal(run, 12);
  }
  return true;
}

export function unownedRelics(run) {
  return RELICS.filter((relic) => !hasRelic(run, relic.id));
}

export function heal(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

/* ---------------- the map ---------------- */
// Rows 0..6 are rooms; row 7 is the boss. Each room links forward to the
// nearest one or two rooms in the next row, so paths braid but never cross
// the whole chart. Room kinds are weighted, with the middle rows richer.

const ROW_KIND_WEIGHTS = [
  [['fight', 10]],
  [['fight', 7], ['event', 3]],
  [['fight', 6], ['event', 2], ['shop', 1.4], ['treasure', 1]],
  [['fight', 5], ['elite', 2.2], ['event', 2], ['rest', 1.4]],
  [['fight', 5], ['event', 2], ['shop', 1.6], ['treasure', 1.2]],
  [['elite', 2.4], ['fight', 4], ['rest', 2], ['event', 1.6]],
  [['rest', 5], ['shop', 2], ['fight', 2]],
];

export function generateMap(rng, actIndex) {
  const rows = [];
  for (let row = 0; row < ROWS_PER_ACT - 1; row += 1) {
    const count = row === 0 ? 3 : rng.int(3, 4);
    const nodes = [];
    for (let i = 0; i < count; i += 1) {
      nodes.push({
        id: `a${actIndex}-r${row}-n${i}`,
        row,
        col: i,
        // spread across the board with a little seeded wobble
        x: count === 1 ? 0.5 : 0.15 + (i / (count - 1)) * 0.7 + rng.next() * 0.03 - 0.015,
        y: row / (ROWS_PER_ACT - 1),
        kind: rng.weighted(ROW_KIND_WEIGHTS[row]),
        next: [],
        done: false,
      });
    }
    rows.push(nodes);
  }
  const boss = {
    id: `a${actIndex}-boss`, row: ROWS_PER_ACT - 1, col: 0, x: 0.5, y: 1,
    kind: 'boss', next: [], done: false,
  };
  rows.push([boss]);

  for (let row = 0; row < ROWS_PER_ACT - 1; row += 1) {
    const here = rows[row];
    const ahead = rows[row + 1];
    for (const node of here) {
      const sorted = ahead.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      // braid to a second room only when it is a short hop, never across the chart
      if (sorted[1] && Math.abs(sorted[1].x - node.x) < 0.3 && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // every room ahead must be reachable from somewhere
    for (const target of ahead) {
      if (!here.some((node) => node.next.includes(target.id))) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { rows, nodes: rows.flat() };
}

export function nodeById(run, id) {
  return run.map.nodes.find((node) => node.id === id) || null;
}

export function reachableNodes(run) {
  if (!run.currentNodeId) return run.map.rows[0];
  const current = nodeById(run, run.currentNodeId);
  if (!current) return [];
  return current.next.map((id) => nodeById(run, id)).filter(Boolean);
}

export function depthLabel(run) {
  const act = actOf(run);
  const row = run.currentNodeId ? nodeById(run, run.currentNodeId).row : 0;
  const base = [0, 120, 420][run.actIndex];
  const span = [120, 300, 420][run.actIndex];
  const meters = Math.round(base + (row / (ROWS_PER_ACT - 1)) * span);
  return `${act.short} · ${meters} m`;
}

/* ---------------- rewards & shop stock ---------------- */
export function rollCardRewards(run, { elite = false, boss = false } = {}) {
  const count = hasRelic(run, 'tide-chart') ? 4 : 3;
  const choices = [];
  const used = new Set();
  for (let i = 0; i < count; i += 1) {
    let rarity = run.rng.weighted([['common', 62], ['uncommon', 30], ['rare', 8]]);
    if ((elite || boss) && hasRelic(run, 'diving-mask') && i === 0) rarity = 'rare';
    if (boss && i === 0) rarity = 'rare';
    let pool = rewardPool(rarity).filter((card) => !used.has(card.id));
    if (!pool.length) pool = rewardPool('common').filter((card) => !used.has(card.id));
    const def = run.rng.pick(pool);
    used.add(def.id);
    choices.push(makeCard(def.id));
  }
  return choices;
}

export function rollRelicChoices(run, count = 3) {
  const pool = unownedRelics(run);
  if (!pool.length) return [];
  return run.rng.sample(pool, Math.min(count, pool.length)).map((relic) => relic.id);
}

export function cardPrice(run, rarity) {
  const base = { common: 48, uncommon: 78, rare: 135 }[rarity] || 60;
  const jitter = run.rng.int(-8, 12);
  const discount = hasRelic(run, 'observatory-key') ? 0.75 : 1;
  return Math.max(10, Math.round((base + jitter) * discount));
}

export function relicPrice(run) {
  const discount = hasRelic(run, 'observatory-key') ? 0.75 : 1;
  return Math.round(run.rng.int(140, 185) * discount);
}

export function buildShop(run) {
  const cards = [];
  const used = new Set();
  const rarities = ['common', 'common', 'uncommon', 'uncommon', 'rare'];
  for (const rarity of rarities) {
    const pool = rewardPool(rarity).filter((card) => !used.has(card.id));
    const def = run.rng.pick(pool);
    used.add(def.id);
    cards.push({ card: makeCard(def.id), price: cardPrice(run, rarity), sold: false });
  }
  const relics = rollRelicChoices(run, 2).map((id) => ({ id, price: relicPrice(run), sold: false }));
  const removeBase = 75;
  const removePrice = Math.round(removeBase * (hasRelic(run, 'observatory-key') ? 0.75 : 1));
  return { cards, relics, removePrice, removeUsed: false };
}

export function advanceAct(run) {
  run.actIndex += 1;
  run.currentNodeId = null;
  run.map = generateMap(run.rng, run.actIndex);
  heal(run, Math.round(run.maxHp * 0.3));
}
