// Screenshot scenes (?shot=cover|map|reward|shop). Each one builds a real
// run through the game's own rules — same map generator, same combat engine,
// same card pool — then arranges a representative moment and freezes it, so
// the screenshots are honest renders of the game a player gets.

import { startCombat, makeEnemy } from './combat.js';
import { makeCard } from './cards.js';
import { buildShop, gainRelic, rollCardRewards } from './state.js';

function seasonedRun(run) {
  // A diver partway through Act II: some relics, a drafted deck, a few scars.
  run.actIndex = 1;
  run.floor = 11;
  run.maxHp = 84;
  run.hp = 63;
  run.gold = 187;
  for (const id of ['brass-compass', 'shark-tooth', 'venom-vial', 'lead-boots', 'singing-conch']) {
    gainRelic(run, id);
  }
  run.deck.push(
    makeCard('toxic-bloom'), makeCard('riptide'), makeCard('glass-spines'),
    makeCard('chart-the-dark'), makeCard('pressure-suit'), makeCard('flurry-of-fins', true),
    makeCard('siren-song'), makeCard('anchor-drop'),
  );
  const rows = run.map.rows;
  rows[0][1].done = true;
  rows[1][1].done = true;
  rows[2][2].done = true;
  run.currentNodeId = rows[2][2].id;
  return rows;
}

export function setupShot(run, shot) {
  if (shot === 'map') {
    seasonedRun(run);
    run.screen = 'map';
    return;
  }
  if (shot === 'reward') {
    seasonedRun(run);
    run.screen = 'reward';
    run.pendingReward = {
      title: 'Elite Slain — the Velvet Ray',
      subtitle: 'The ray folds like a closing book. Choose a card for your deck.',
      gold: 52,
      healed: 6,
      cards: [makeCard('maelstrom'), makeCard('venom-glands'), makeCard('hull-crusher'), makeCard('second-wind')],
      next: 'map',
    };
    return;
  }
  if (shot === 'shop') {
    seasonedRun(run);
    run.gold = 264;
    run.shop = buildShop(run);
    run.screen = 'shop';
    return;
  }
  // cover: a rich mid-fight moment — two enemies with intents and statuses,
  // a full hand, Air to spend, relics up top and the descent rail alongside.
  const rows = seasonedRun(run);
  run.currentNodeId = rows[3][1].id;
  rows[3][1].kind = 'elite';
  const combat = startCombat(run, 'elite');
  combat.enemies = [makeEnemy(run, 'seahorse-lancer'), makeEnemy(run, 'glass-squid')];
  const [lancer, squid] = combat.enemies;
  lancer.hp = 31; lancer.maxHp = 44; lancer.venom = 6; lancer.exposed = 2; lancer.moveIndex = 0;
  squid.hp = 38; squid.maxHp = 42; squid.weak = 1; squid.block = 6; squid.moveIndex = 0;
  combat.turn = 3;
  combat.energy = 3;
  combat.maxEnergy = 3;
  combat.player.block = 9;
  combat.player.barbs = 4;
  combat.player.might = 1;
  combat.powers = { 'pressure-suit': 4 };
  combat.hand = [
    makeCard('toxic-bloom'), makeCard('flurry-of-fins', true), makeCard('reef-wall'),
    makeCard('blood-in-water'), makeCard('chart-the-dark'),
  ];
  combat.drawPile = run.deck.slice(0, 9);
  combat.discardPile = run.deck.slice(9, 13);
  run.shotLog = [
    'Seahorse Lancer rises from the dark.',
    'You play Toxic Bloom.',
    'Glass Squid is Weakened.',
    'Venom ticks for 6 on Seahorse Lancer.',
  ];
  run.screen = 'combat';
}
