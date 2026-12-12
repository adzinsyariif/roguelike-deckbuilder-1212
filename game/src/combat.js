// Combat engine: turns, energy (Air), statuses and intents. The engine owns
// no DOM — it mutates run state and emits events ({type, ...}) that the
// renderer turns into floating numbers, shakes and log lines.
//
// Statuses: Venom ticks at the start of the victim's turn, Exposed makes
// attacks land half again as hard, Weak blunts them, Might adds damage to
// every hit, Barbs punish attackers, Regen knits wounds shut, Block soaks.

import { ENEMIES, BOSSES, ACTS } from './enemies.js';
import { cardDef, cardCost, cardFx } from './cards.js';
import { hasRelic } from './state.js';

export function makeEnemy(run, id) {
  const def = ENEMIES[id] || BOSSES.find((boss) => boss.id === id);
  const hp = run.rng.int(def.hp[0], def.hp[1]);
  return {
    id, name: def.name, art: def.art, tier: def.tier, title: def.title || '',
    maxHp: hp, hp, block: 0,
    venom: 0, exposed: 0, weak: 0, might: 0, barbs: 0, regen: 0,
    moves: def.moves, moveIndex: run.rng.int(0, def.moves.length - 1),
    dmgBonus: def.tier === 'elite' ? run.actIndex : 0,
    alive: true,
  };
}

export function encounterFor(run, kind) {
  const act = ACTS[run.actIndex];
  if (kind === 'boss') return [BOSSES[run.actIndex].id];
  if (kind === 'elite') {
    const elite = run.rng.pick(act.elites);
    return run.actIndex === 2 && run.rng.chance(0.4)
      ? [elite, run.rng.pick(act.normals)]
      : [elite];
  }
  const roll = run.rng.next();
  const count = run.actIndex === 0 ? (roll < 0.45 ? 1 : 2) : (roll < 0.35 ? 1 : roll < 0.85 ? 2 : 3);
  const group = [];
  for (let i = 0; i < count; i += 1) group.push(run.rng.pick(act.normals));
  return group;
}

export function startCombat(run, kind) {
  const combat = {
    kind,
    enemies: encounterFor(run, kind).map((id) => makeEnemy(run, id)),
    drawPile: run.rng.shuffle(run.deck),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    energy: 0,
    maxEnergy: 3,
    turn: 0,
    player: { block: 0, venom: 0, exposed: 0, weak: 0, might: 0, barbs: 0, regen: 0 },
    powers: {},
    cardsPlayedThisTurn: 0,
    totalPlayed: 0,
    firstCardFree: hasRelic(run, 'drowned-bell'),
    over: false,
    won: false,
    events: [],
  };
  run.combat = combat;
  if (hasRelic(run, 'lead-boots')) combat.player.block += 8;
  if (hasRelic(run, 'black-pearl')) combat.player.might += 1;
  if (hasRelic(run, 'venom-vial')) for (const enemy of combat.enemies) enemy.venom += 3;
  emit(combat, { type: 'log', text: combat.enemies.length > 1
    ? `${combat.enemies.map((e) => e.name).join(' and ')} rise from the dark.`
    : `${combat.enemies[0].name} rises from the dark.` });
  beginPlayerTurn(run);
  return combat;
}

function emit(combat, event) {
  combat.events.push(event);
}

export function drainEvents(combat) {
  const events = combat.events;
  combat.events = [];
  return events;
}

function powerAmount(combat, id) {
  return combat.powers[id] || 0;
}

export function drawCards(run, count) {
  const combat = run.combat;
  let drawn = 0;
  for (let i = 0; i < count; i += 1) {
    if (combat.hand.length >= 10) break;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) break;
      combat.drawPile = run.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      emit(combat, { type: 'shuffle' });
    }
    combat.hand.push(combat.drawPile.pop());
    drawn += 1;
  }
  if (drawn) emit(combat, { type: 'draw', count: drawn });
  return drawn;
}

function beginPlayerTurn(run) {
  const combat = run.combat;
  combat.turn += 1;
  combat.cardsPlayedThisTurn = 0;
  const player = combat.player;

  if (combat.turn > 1) {
    player.block = hasRelic(run, 'iron-anchor') ? Math.floor(player.block / 2) : 0;
  }
  if (player.venom > 0) {
    hurtPlayer(run, player.venom, 'venom');
    player.venom = Math.max(0, player.venom - 1);
    if (combat.over) return;
  }
  if (player.regen > 0) healPlayer(run, player.regen);

  combat.maxEnergy = 3 + powerAmount(combat, 'kraken-heart');
  combat.energy = combat.maxEnergy;
  if (combat.turn === 1 && hasRelic(run, 'spare-air-tank')) combat.energy += 1;

  const suit = powerAmount(combat, 'pressure-suit');
  if (suit) gainBlock(run, suit);
  const lantern = powerAmount(combat, 'storm-lantern');
  if (lantern) for (const enemy of livingEnemies(combat)) damageEnemy(run, enemy, lantern, { source: 'power' });
  if (hasRelic(run, 'storm-lantern-relic')) {
    const alive = livingEnemies(combat);
    if (alive.length) damageEnemy(run, run.rng.pick(alive), 3, { source: 'relic' });
  }
  checkCombatEnd(run);
  if (combat.over) return;

  let draw = 5 + powerAmount(combat, 'favorable-current');
  if (combat.turn === 1 && hasRelic(run, 'brass-compass')) draw += 1;
  drawCards(run, draw);
  emit(combat, { type: 'turn', turn: combat.turn });
}

export function livingEnemies(combat) {
  return combat.enemies.filter((enemy) => enemy.alive);
}

function gainBlock(run, amount) {
  const combat = run.combat;
  const bonus = powerAmount(combat, 'coral-armor');
  combat.player.block += amount + (amount > 0 ? bonus : 0);
  emit(combat, { type: 'block', target: 'player', amount: amount + (amount > 0 ? bonus : 0) });
}

function healPlayer(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  if (run.hp > before) emit(run.combat, { type: 'heal', target: 'player', amount: run.hp - before });
  return run.hp - before;
}

// Raw damage to the player, soaked by Block unless kind is venom.
function hurtPlayer(run, amount, kind = 'attack') {
  const combat = run.combat;
  let remaining = amount;
  if (kind !== 'venom' && combat.player.block > 0) {
    const soaked = Math.min(combat.player.block, remaining);
    combat.player.block -= soaked;
    remaining -= soaked;
    if (soaked) emit(combat, { type: 'blocked', target: 'player', amount: soaked });
  }
  if (remaining > 0) {
    run.hp -= remaining;
    emit(combat, { type: 'damage', target: 'player', amount: remaining, kind });
  }
  if (run.hp <= 0) {
    run.hp = 0;
    combat.over = true;
    combat.won = false;
    emit(combat, { type: 'defeat' });
  }
  return remaining;
}

// One hit from the player (or a power) onto an enemy.
function damageEnemy(run, enemy, base, { pierce = false, source = 'card', lifesteal = false } = {}) {
  const combat = run.combat;
  if (!enemy.alive) return 0;
  let amount = base;
  if (source === 'card') {
    amount += combat.player.might;
    if (hasRelic(run, 'shark-tooth')) amount += 1;
    if (combat.player.weak > 0) amount = Math.floor(amount * 0.75);
  }
  if (enemy.exposed > 0 && source === 'card') amount = Math.floor(amount * 1.5);
  amount = Math.max(0, amount);

  let remaining = amount;
  if (!pierce && enemy.block > 0) {
    const soaked = Math.min(enemy.block, remaining);
    enemy.block -= soaked;
    remaining -= soaked;
    if (soaked) emit(combat, { type: 'blocked', target: enemy, amount: soaked });
  }
  if (remaining > 0) {
    enemy.hp -= remaining;
    run.stats.damageDealt += remaining;
    emit(combat, { type: 'damage', target: enemy, amount: remaining, kind: source });
    if (lifesteal) healPlayer(run, remaining);
  } else if (amount === 0) {
    emit(combat, { type: 'damage', target: enemy, amount: 0, kind: source });
  }
  if (enemy.hp <= 0 && enemy.alive) {
    enemy.hp = 0;
    enemy.alive = false;
    run.stats.kills += 1;
    if (enemy.tier === 'elite') run.stats.elitesSlain += 1;
    emit(combat, { type: 'kill', target: enemy });
    emit(combat, { type: 'log', text: `${enemy.name} sinks, trailing bubbles.` });
  }
  return remaining;
}

function checkCombatEnd(run) {
  const combat = run.combat;
  if (!combat.over && livingEnemies(combat).length === 0) {
    combat.over = true;
    combat.won = true;
    emit(combat, { type: 'victory' });
  }
}

export function effectiveCost(run, instance) {
  const combat = run.combat;
  // The Drowned Bell rings once: the first card of the combat costs no Air.
  if (combat && combat.firstCardFree && combat.totalPlayed === 0 && combat.hand.includes(instance)) {
    return 0;
  }
  return cardCost(instance);
}

export function canPlay(run, instance) {
  const combat = run.combat;
  return !combat.over && effectiveCost(run, instance) <= combat.energy;
}

export function playCard(run, handIndex, targetEnemy = null) {
  const combat = run.combat;
  const instance = combat.hand[handIndex];
  if (!instance || combat.over) return false;
  const def = cardDef(instance);
  const cost = effectiveCost(run, instance);
  if (cost > combat.energy) return false;
  if (def.target === 'enemy' && (!targetEnemy || !targetEnemy.alive)) return false;

  combat.energy -= cost;
  combat.hand.splice(handIndex, 1);
  combat.cardsPlayedThisTurn += 1;
  combat.totalPlayed += 1;
  run.stats.cardsPlayed += 1;
  emit(combat, { type: 'play', card: instance, target: targetEnemy });
  emit(combat, { type: 'log', text: `You play ${def.name}${instance.upgraded ? '+' : ''}.` });

  let exhausted = false;
  const targets = def.target === 'all' ? livingEnemies(combat)
    : def.target === 'enemy' ? [targetEnemy] : [null];

  for (const op of cardFx(instance)) {
    if (op.dmg !== undefined) {
      for (const enemy of targets) {
        damageEnemy(run, enemy, op.dmg, { pierce: !!op.pierce, lifesteal: !!op.lifesteal });
      }
    } else if (op.hits) {
      for (const enemy of targets) {
        for (const hit of op.hits) damageEnemy(run, enemy, hit, {});
      }
    } else if (op.dmgIfVenom !== undefined) {
      if (targetEnemy && targetEnemy.alive && targetEnemy.venom > 0) {
        damageEnemy(run, targetEnemy, op.dmgIfVenom, {});
      }
    } else if (op.dmgFromBlock !== undefined) {
      damageEnemy(run, targetEnemy, combat.player.block + op.dmgFromBlock, {});
    } else if (op.block !== undefined) {
      gainBlock(run, op.block);
    } else if (op.draw !== undefined) {
      drawCards(run, op.draw);
    } else if (op.energy !== undefined) {
      combat.energy += op.energy;
      emit(combat, { type: 'energy', amount: op.energy });
    } else if (op.venom !== undefined) {
      for (const enemy of targets) if (enemy.alive) {
        enemy.venom += op.venom;
        emit(combat, { type: 'status', target: enemy, status: 'venom', amount: op.venom });
      }
    } else if (op.exposed !== undefined) {
      for (const enemy of targets) if (enemy.alive) {
        enemy.exposed += op.exposed;
        emit(combat, { type: 'status', target: enemy, status: 'exposed', amount: op.exposed });
      }
    } else if (op.weak !== undefined) {
      for (const enemy of targets) if (enemy.alive) {
        enemy.weak += op.weak;
        emit(combat, { type: 'status', target: enemy, status: 'weak', amount: op.weak });
      }
    } else if (op.doubleVenom) {
      if (targetEnemy && targetEnemy.alive) {
        targetEnemy.venom *= 2;
        emit(combat, { type: 'status', target: targetEnemy, status: 'venom', amount: targetEnemy.venom });
      }
    } else if (op.might !== undefined) {
      combat.player.might += op.might;
      emit(combat, { type: 'status', target: 'player', status: 'might', amount: op.might });
    } else if (op.barbs !== undefined) {
      combat.player.barbs += op.barbs;
      emit(combat, { type: 'status', target: 'player', status: 'barbs', amount: op.barbs });
    } else if (op.regen !== undefined) {
      combat.player.regen += op.regen;
      emit(combat, { type: 'status', target: 'player', status: 'regen', amount: op.regen });
    } else if (op.heal !== undefined) {
      healPlayer(run, op.heal);
    } else if (op.gold !== undefined) {
      run.gold += op.gold;
      run.stats.goldEarned += op.gold;
      emit(combat, { type: 'gold', amount: op.gold });
    } else if (op.power) {
      combat.powers[op.power] = (combat.powers[op.power] || 0) + op.amount;
      emit(combat, { type: 'power', power: op.power, amount: op.amount });
    } else if (op.exhaust) {
      exhausted = true;
    }
    checkCombatEnd(run);
    if (combat.over) break;
  }

  if (def.type === 'power' || exhausted) {
    combat.exhaustPile.push(instance);
    if (exhausted && hasRelic(run, 'dragnet') && !combat.over) drawCards(run, 1);
  } else {
    combat.discardPile.push(instance);
  }
  checkCombatEnd(run);
  return true;
}

function enemyAct(run, enemy) {
  const combat = run.combat;
  const move = enemy.moves[enemy.moveIndex % enemy.moves.length];
  enemy.moveIndex += 1;
  emit(combat, { type: 'enemyAct', target: enemy, move });

  if (move.block) {
    enemy.block += move.block;
    emit(combat, { type: 'block', target: enemy, amount: move.block });
  }
  if (move.might) enemy.might += move.might;
  if (move.regen) enemy.regen += move.regen;
  if (move.barbs) enemy.barbs += move.barbs;
  if (move.weak) {
    combat.player.weak += move.weak;
    emit(combat, { type: 'status', target: 'player', status: 'weak', amount: move.weak });
  }
  if (move.exposed) {
    combat.player.exposed += move.exposed;
    emit(combat, { type: 'status', target: 'player', status: 'exposed', amount: move.exposed });
  }
  if (move.venom) {
    combat.player.venom += move.venom;
    emit(combat, { type: 'status', target: 'player', status: 'venom', amount: move.venom });
  }
  if (move.charge) emit(combat, { type: 'log', text: `${enemy.name} gathers itself for something terrible.` });
  if (move.atk) {
    const hits = move.hits || 1;
    for (let i = 0; i < hits; i += 1) {
      if (combat.over) break;
      let amount = move.atk + enemy.dmgBonus + enemy.might;
      if (enemy.weak > 0) amount = Math.floor(amount * 0.75);
      if (combat.player.exposed > 0) amount = Math.floor(amount * 1.5);
      hurtPlayer(run, Math.max(0, amount), 'attack');
      if (combat.player.barbs > 0 && enemy.alive && !combat.over) {
        damageEnemy(run, enemy, combat.player.barbs, { source: 'barbs' });
      }
      checkCombatEnd(run);
    }
  }
}

export function endTurn(run) {
  const combat = run.combat;
  if (combat.over) return;
  // hand goes to the discard; the sea takes its turn
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  if (combat.player.weak > 0) combat.player.weak -= 1;
  for (const enemy of livingEnemies(combat)) if (enemy.exposed > 0) enemy.exposed -= 1;
  emit(combat, { type: 'enemyTurn' });

  for (const enemy of combat.enemies) {
    if (!enemy.alive || combat.over) continue;
    enemy.block = 0;
    if (enemy.venom > 0) {
      const tick = enemy.venom + powerAmount(combat, 'venom-glands');
      enemy.hp -= tick;
      run.stats.damageDealt += tick;
      emit(combat, { type: 'damage', target: enemy, amount: tick, kind: 'venom' });
      enemy.venom = Math.max(0, enemy.venom - 1);
      if (enemy.hp <= 0) {
        enemy.hp = 0;
        enemy.alive = false;
        run.stats.kills += 1;
        if (enemy.tier === 'elite') run.stats.elitesSlain += 1;
        emit(combat, { type: 'kill', target: enemy });
        emit(combat, { type: 'log', text: `${enemy.name} succumbs to the venom.` });
        checkCombatEnd(run);
        continue;
      }
    }
    if (enemy.regen > 0 && enemy.alive) {
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + enemy.regen);
      emit(combat, { type: 'heal', target: enemy, amount: enemy.regen });
    }
    enemyAct(run, enemy);
    if (enemy.weak > 0) enemy.weak -= 1;
    checkCombatEnd(run);
  }
  if (combat.player.exposed > 0) combat.player.exposed -= 1;
  if (!combat.over) beginPlayerTurn(run);
}

export function currentMove(enemy) {
  return enemy.moves[enemy.moveIndex % enemy.moves.length];
}

export function combatRewards(run) {
  const combat = run.combat;
  const base = combat.kind === 'boss' ? run.rng.int(85, 110)
    : combat.kind === 'elite' ? run.rng.int(38, 58)
      : run.rng.int(14, 26);
  const gold = Math.round(base * (hasRelic(run, 'gilded-hook') ? 1.4 : 1));
  return { gold };
}
