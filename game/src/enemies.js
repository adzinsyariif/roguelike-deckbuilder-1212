// The bestiary of the drowned observatory. Each creature has a move pattern;
// every move telegraphs an intent (attack, guard, buff, hex, or a charged
// blow) so the player can always plan around what is coming.
// Move ops mirror card ops: { atk, hits, block, might, weak, exposed, venom,
// regen, barbs, charge } — charge means "next move hits much harder".

export const ENEMIES = {
  'snapper-crab': { name: 'Snapper Crab', art: 'crab', hp: [26, 32], tier: 'normal',
    moves: [{ atk: 7 }, { atk: 5, block: 6 }, { atk: 9 }] },
  'drift-jelly': { name: 'Drift Jelly', art: 'jelly', hp: [22, 28], tier: 'normal',
    moves: [{ venom: 3 }, { atk: 6 }, { weak: 1, atk: 4 }] },
  'lantern-eel': { name: 'Lantern Eel', art: 'eel', hp: [24, 30], tier: 'normal',
    moves: [{ atk: 4, hits: 2 }, { charge: true }, { atk: 13 }] },
  'pearl-clam': { name: 'Pearl Clam', art: 'clam', hp: [34, 40], tier: 'normal',
    moves: [{ block: 10 }, { atk: 8 }, { block: 7, might: 1 }] },
  'urchin-mine': { name: 'Urchin Mine', art: 'urchin', hp: [28, 34], tier: 'normal',
    moves: [{ barbs: 3, block: 5 }, { atk: 8 }, { atk: 6, venom: 2 }] },
  'seahorse-lancer': { name: 'Seahorse Lancer', art: 'seahorse', hp: [38, 46], tier: 'normal',
    moves: [{ atk: 10 }, { exposed: 1, atk: 6 }, { atk: 7, block: 7 }] },
  'reef-turtle': { name: 'Reef Turtle', art: 'turtle', hp: [52, 60], tier: 'normal',
    moves: [{ block: 12 }, { atk: 11 }, { regen: 4, block: 6 }] },
  'glass-squid': { name: 'Glass Squid', art: 'squid', hp: [36, 44], tier: 'normal',
    moves: [{ atk: 5, hits: 2 }, { weak: 2 }, { atk: 12 }] },
  'barnacle-golem': { name: 'Barnacle Golem', art: 'golem', hp: [56, 66], tier: 'elite',
    moves: [{ atk: 12 }, { block: 12, might: 1 }, { atk: 8, hits: 2 }, { charge: true }, { atk: 19 }] },
  'moray-priest': { name: 'Moray Priest', art: 'moray', hp: [56, 66], tier: 'elite',
    moves: [{ venom: 4, weak: 1 }, { atk: 12 }, { regen: 6, block: 8 }, { atk: 8, venom: 3 }] },
  'velvet-ray': { name: 'Velvet Ray', art: 'ray', hp: [58, 68], tier: 'elite',
    moves: [{ atk: 7, hits: 3 }, { exposed: 2, atk: 8 }, { block: 12, might: 2 }] },
  'angler-warden': { name: 'Angler Warden', art: 'angler', hp: [72, 84], tier: 'elite',
    moves: [{ atk: 14 }, { charge: true }, { atk: 24 }, { weak: 2, block: 10 }] },
  'reef-shark': { name: 'Reef Shark', art: 'shark', hp: [68, 80], tier: 'elite',
    moves: [{ atk: 8, hits: 2 }, { might: 2 }, { atk: 18 }, { atk: 12, exposed: 1 }] },
};

export const BOSSES = [
  { id: 'mother-of-pearl', name: 'Mother of Pearl', art: 'octopus', hp: [96, 96], tier: 'boss',
    title: 'Guardian of the Shallows',
    moves: [{ atk: 9, hits: 2 }, { venom: 3, weak: 1 }, { block: 14, might: 1 }, { charge: true }, { atk: 22 }, { atk: 12, exposed: 1 }] },
  { id: 'the-bell-whale', name: 'The Bell Whale', art: 'whale', hp: [142, 142], tier: 'boss',
    title: 'Voice of the Kelp Graveyard',
    moves: [{ atk: 14 }, { block: 18, regen: 5 }, { atk: 8, hits: 3 }, { weak: 2, exposed: 1 }, { charge: true }, { atk: 27 }] },
  { id: 'the-pressure-dark', name: 'The Pressure Dark', art: 'leviathan', hp: [192, 192], tier: 'boss',
    title: 'What the Observatory Was Built to Watch',
    moves: [{ atk: 12, hits: 2 }, { venom: 4, exposed: 1 }, { might: 2, block: 16 }, { charge: true }, { atk: 30 }, { atk: 16, weak: 2 }] },
];

export const ACTS = [
  { name: 'Act I — The Sunlit Shallows', short: 'Sunlit Shallows', depth: '40 m',
    normals: ['snapper-crab', 'drift-jelly', 'lantern-eel', 'pearl-clam'],
    elites: ['barnacle-golem', 'moray-priest'],
    flavor: 'Sunlight still reaches here. The observatory bells ring somewhere below.' },
  { name: 'Act II — The Kelp Graveyard', short: 'Kelp Graveyard', depth: '180 m',
    normals: ['urchin-mine', 'seahorse-lancer', 'reef-turtle', 'glass-squid', 'drift-jelly'],
    elites: ['velvet-ray', 'angler-warden', 'barnacle-golem'],
    flavor: 'Ships rest upright in the kelp, lanterns still lit, crews long gone.' },
  { name: 'Act III — The Pressure Dark', short: 'Pressure Dark', depth: '620 m',
    normals: ['glass-squid', 'seahorse-lancer', 'reef-turtle', 'urchin-mine', 'lantern-eel'],
    elites: ['reef-shark', 'angler-warden', 'velvet-ray'],
    flavor: 'No light but yours. The brass groans. Something down here is counting your heartbeats.' },
];

export function intentOf(move) {
  if (!move) return { kind: 'calm', label: 'Waiting' };
  if (move.charge) return { kind: 'charge', label: 'Charging…' };
  if (move.atk) {
    const hits = move.hits || 1;
    return { kind: 'attack', label: hits > 1 ? `${move.atk} × ${hits}` : `${move.atk}`, dmg: move.atk, hits };
  }
  if (move.block && !move.might && !move.regen) return { kind: 'calm', label: `Guard ${move.block}` };
  if (move.weak || move.exposed || move.venom) return { kind: 'debuff', label: 'Hexing' };
  return { kind: 'buff', label: 'Gathering strength' };
}

export function moveDescription(move, enemyName) {
  if (!move) return `${enemyName} waits.`;
  const parts = [];
  if (move.charge) parts.push('is charging a devastating blow');
  if (move.atk) parts.push(`will attack for ${move.atk}${move.hits > 1 ? ` × ${move.hits}` : ''}`);
  if (move.block) parts.push(`will gain ${move.block} Block`);
  if (move.might) parts.push(`will gain ${move.might} Might`);
  if (move.regen) parts.push(`will regenerate ${move.regen} HP a turn`);
  if (move.barbs) parts.push(`will grow ${move.barbs} Barbs`);
  if (move.weak) parts.push(`will apply ${move.weak} Weak to you`);
  if (move.exposed) parts.push(`will apply ${move.exposed} Exposed to you`);
  if (move.venom) parts.push(`will apply ${move.venom} Venom to you`);
  return `${enemyName} ${parts.join(' and ')}.`;
}
