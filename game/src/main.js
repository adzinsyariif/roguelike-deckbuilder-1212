// Tidebound — controller. Owns the run, routes between screens, translates
// clicks and keys into engine calls, and turns combat events into floating
// numbers, log lines and synthesized sound. No network, no storage: a run
// lives in memory and in its seed.

import { newRun, actOf, nodeById, heal, gainRelic, rollCardRewards, rollRelicChoices, buildShop, advanceAct } from './state.js';
import { startCombat, playCard, endTurn, drainEvents, combatRewards, canPlay } from './combat.js';
import { cardDef, makeCard, rewardPool } from './cards.js';
import { RELIC_BY_ID } from './relics.js';
import { EVENTS } from './events.js';
import { renderTopBar, combatScreen, cardElement, el, escapeHtml, floatNumber, toast, bindTooltips, announce } from './render.js';
import { titleScreen, mapScreen, rewardScreen, shopScreen, restScreen, eventScreen, endScreen } from './screens.js';
import { sfx, toggleMute, isMuted } from './audio.js';
import { icon } from './art.js';
import { randomSeedText } from './rng.js';
import { setupShot } from './shots.js';

const stage = document.getElementById('stage');
const screenEl = document.getElementById('screen');
const overlayEl = document.getElementById('overlay');

const params = new URLSearchParams(location.search);
let run = newRun(params.get('seed') || randomSeedText());
let selectedUid = null;
let logLines = [];
let overlayMode = null; // { kind: 'deck'|'help'|'pick', ... }

if (params.get('shot')) {
  setupShot(run, params.get('shot'));
  logLines = run.shotLog || [];
}

/* ---------------- rendering ---------------- */
function render() {
  renderTopBar(run);
  selectedUid = run.screen === 'combat' ? selectedUid : null;
  let node;
  if (run.screen === 'title') node = titleScreen(run, { onStart: startDescent, onHelp: () => openOverlay({ kind: 'help' }) });
  else if (run.screen === 'map') node = mapScreen(run, { onNode: enterNode });
  else if (run.screen === 'combat') node = combatScreen(run, { selectedUid, logLines });
  else if (run.screen === 'reward') node = rewardScreen(run, { onCard: takeRewardCard, onSkip: skipRewardCard, onRelic: takeRewardRelic });
  else if (run.screen === 'shop') node = shopScreen(run, { onBuyCard: buyCard, onBuyRelic: buyRelic, onRemove: shopRemove, onLeave: leaveToMap });
  else if (run.screen === 'rest') node = restScreen(run, { onHeal: restHeal, onUpgrade: restUpgrade });
  else if (run.screen === 'event') node = eventScreen(run, { onChoice: chooseEvent });
  else if (run.screen === 'victory') node = endScreen(run, true, { onRestart: restart });
  else if (run.screen === 'defeat') node = endScreen(run, false, { onRestart: restart });
  screenEl.replaceChildren(node);
  if (run.screen === 'combat') wireCombat(node);
  announce(screenAnnouncement());
}

function screenAnnouncement() {
  const names = {
    title: 'Tidebound title screen', map: `${actOf(run).name} map`, combat: 'Combat',
    reward: 'Choose a reward', shop: 'The Salvage Stall', rest: 'A pocket of air',
    event: run.event ? run.event.title : 'A strange room',
    victory: 'Victory', defeat: 'Defeat',
  };
  return `${names[run.screen] || run.screen}. HP ${run.hp} of ${run.maxHp}, ${run.gold} shells.`;
}

/* ---------------- run flow ---------------- */
function startDescent() {
  sfx.unlock();
  sfx.bubble();
  run.screen = 'map';
  render();
  toast(stage, `${actOf(run).name} — choose your first dive`);
}

function restart() {
  run = newRun(randomSeedText());
  logLines = [];
  selectedUid = null;
  run.screen = 'map';
  render();
  toast(stage, 'A new descent, a new sea');
}

function enterNode(node) {
  sfx.click();
  run.currentNodeId = node.id;
  node.done = true;
  if (node.kind === 'fight' || node.kind === 'elite' || node.kind === 'boss') {
    logLines = [];
    startCombat(run, node.kind);
    run.screen = 'combat';
    render();
    processEvents();
  } else if (node.kind === 'rest') {
    run.screen = 'rest';
    render();
  } else if (node.kind === 'shop') {
    run.shop = buildShop(run);
    run.screen = 'shop';
    render();
  } else if (node.kind === 'treasure') {
    const relics = rollRelicChoices(run, 3);
    if (relics.length) {
      run.pendingReward = {
        title: 'A Sunken Strongbox', subtitle: 'The lock gives with a sigh of bubbles. Choose a relic.',
        gold: 0, relics, next: 'map',
      };
    } else {
      run.gold += 90;
      run.pendingReward = {
        title: 'A Sunken Strongbox', subtitle: 'No relics left in the sea — but plenty of shells.',
        gold: 90, cards: rollCardRewards(run), next: 'map',
      };
    }
    run.floor += 1;
    run.screen = 'reward';
    render();
  } else if (node.kind === 'event') {
    run.event = run.rng.pick(EVENTS);
    run.screen = 'event';
    render();
  }
}

function leaveToMap() {
  run.floor += 1;
  run.screen = 'map';
  render();
}

function afterCombat() {
  const combat = run.combat;
  if (!combat.won) {
    run.screen = 'defeat';
    sfx.defeat();
    render();
    return;
  }
  sfx.victory();
  const { gold } = combatRewards(run);
  run.gold += gold;
  run.stats.goldEarned += gold;
  // Catch your breath in the quiet water; the conch sings you whole-er.
  let healed = heal(run, 3);
  if (run.relics.includes('singing-conch')) healed += heal(run, 6);
  const kind = combat.kind;
  const title = kind === 'boss' ? `${combat.enemies[0].name} Falls`
    : kind === 'elite' ? 'Elite Slain' : 'The Water Clears';
  run.pendingReward = {
    title,
    subtitle: kind === 'boss'
      ? 'The way down opens. Choose a card, then claim a relic.'
      : 'Choose a card for your deck — or skip it and keep the deck lean.',
    gold, healed,
    cards: rollCardRewards(run, { elite: kind === 'elite', boss: kind === 'boss' }),
    relicAfter: kind === 'elite' || kind === 'boss',
    next: kind === 'boss' ? (run.actIndex >= 2 ? 'victory' : 'act') : 'map',
  };
  run.floor += 1;
  run.screen = 'reward';
  render();
}

function takeRewardCard(instance) {
  run.deck.push(instance);
  sfx.cardPlay();
  toast(stage, `${cardDef(instance).name} added to your deck`);
  continueReward();
}

function skipRewardCard() {
  sfx.click();
  continueReward();
}

function continueReward() {
  const reward = run.pendingReward;
  if (reward.relicAfter) {
    const relics = rollRelicChoices(run, 3);
    if (relics.length) {
      run.pendingReward = {
        title: 'Salvage a Relic', subtitle: 'Something wonderful glints in the silt. Choose one.',
        gold: 0, relics, next: reward.next,
      };
      run.screen = 'reward';
      render();
      return;
    }
  }
  finishReward(reward.next);
}

function takeRewardRelic(id) {
  gainRelic(run, id);
  sfx.relic();
  toast(stage, `Relic salvaged: ${RELIC_BY_ID[id].name}`);
  finishReward(run.pendingReward.next);
}

function finishReward(next) {
  run.pendingReward = null;
  if (next === 'victory') {
    run.screen = 'victory';
    render();
  } else if (next === 'act') {
    advanceAct(run);
    run.screen = 'map';
    render();
    toast(stage, `${actOf(run).name} — the water darkens`);
  } else {
    run.screen = 'map';
    render();
  }
}

/* ---------------- shop / rest / events ---------------- */
function buyCard(offer) {
  if (offer.sold || run.gold < offer.price) { toast(stage, 'Not enough shells'); return; }
  run.gold -= offer.price;
  offer.sold = true;
  run.deck.push(offer.card);
  sfx.gold();
  toast(stage, `${cardDef(offer.card).name} added to your deck`);
  render();
}

function buyRelic(offer) {
  if (offer.sold || run.gold < offer.price) { toast(stage, 'Not enough shells'); return; }
  run.gold -= offer.price;
  offer.sold = true;
  gainRelic(run, offer.id);
  sfx.relic();
  toast(stage, `Relic salvaged: ${RELIC_BY_ID[offer.id].name}`);
  render();
}

function shopRemove() {
  const shop = run.shop;
  if (shop.removeUsed || run.gold < shop.removePrice) return;
  openOverlay({
    kind: 'pick', title: 'Forget which card?',
    filter: () => true,
    onPick: (instance) => {
      run.gold -= shop.removePrice;
      shop.removeUsed = true;
      run.deck = run.deck.filter((card) => card.uid !== instance.uid);
      sfx.gold();
      toast(stage, `${cardDef(instance).name} forgotten`);
      closeOverlay();
      render();
    },
  });
}

function restHeal() {
  const healed = heal(run, Math.round(run.maxHp * 0.3));
  sfx.heal();
  toast(stage, `You rest. +${healed} HP`);
  leaveToMap();
}

function restUpgrade() {
  openOverlay({
    kind: 'pick', title: 'Upgrade which card?',
    filter: (instance) => !instance.upgraded,
    onPick: (instance) => {
      instance.upgraded = true;
      sfx.relic();
      toast(stage, `${cardDef(instance).name}+ — sharper than before`);
      closeOverlay();
      leaveToMap();
    },
  });
}

function chooseEvent(index) {
  const choice = run.event.choices[index];
  const fx = choice.effect;
  const done = (message) => {
    if (message) toast(stage, message);
    run.event = null;
    leaveToMap();
  };
  if (fx.gold) {
    run.gold = Math.max(0, run.gold + fx.gold);
    if (fx.gold > 0) { run.stats.goldEarned += fx.gold; sfx.gold(); }
  }
  if (fx.hp) {
    run.hp += fx.hp;
    if (run.hp <= 0) { run.hp = 0; run.screen = 'defeat'; sfx.defeat(); render(); return; }
  }
  if (fx.maxHp) run.maxHp += fx.maxHp;
  if (fx.heal) { heal(run, fx.heal); sfx.heal(); }
  if (fx.relic) {
    const relics = rollRelicChoices(run, 1);
    if (relics.length) {
      gainRelic(run, relics[0]);
      sfx.relic();
      done(`Relic salvaged: ${RELIC_BY_ID[relics[0]].name}`);
      return;
    }
    run.gold += 60;
    done('No relic — but 60 shells in the silt');
    return;
  }
  if (fx.rareCard) {
    const def = run.rng.pick(rewardPool('rare'));
    run.deck.push(makeCard(def.id));
    done(`${def.name} added to your deck`);
    return;
  }
  if (fx.upgradeRandom) {
    const pool = run.deck.filter((card) => !card.upgraded);
    if (pool.length) {
      const target = run.rng.pick(pool);
      target.upgraded = true;
      done(`${cardDef(target).name} upgraded`);
      return;
    }
  }
  if (fx.duplicateRandom) {
    const target = run.rng.pick(run.deck);
    run.deck.push(makeCard(target.id, target.upgraded));
    done(`A second ${cardDef(target).name} joins the deck`);
    return;
  }
  if (fx.upgradeChoice) {
    openOverlay({
      kind: 'pick', title: 'Upgrade which card?',
      filter: (instance) => !instance.upgraded,
      onPick: (instance) => {
        instance.upgraded = true;
        sfx.relic();
        closeOverlay();
        done(`${cardDef(instance).name} upgraded`);
      },
    });
    return;
  }
  if (fx.removeChoice) {
    openOverlay({
      kind: 'pick', title: 'Remove which card?',
      filter: () => true,
      onPick: (instance) => {
        run.deck = run.deck.filter((card) => card.uid !== instance.uid);
        closeOverlay();
        done(`${cardDef(instance).name} left in the mirror`);
      },
    });
    return;
  }
  done(choice.label === 'Bow and swim on' ? 'The candles watch you go' : null);
}

/* ---------------- combat interaction ---------------- */
function wireCombat(root) {
  const combat = run.combat;
  root.querySelectorAll('#hand .card').forEach((cardEl, index) => {
    cardEl.addEventListener('click', () => onCardClicked(index));
  });
  root.querySelectorAll('.combatant.enemy').forEach((enemyEl, index) => {
    enemyEl.addEventListener('click', () => onEnemyClicked(index));
  });
  root.querySelector('#btn-end-turn').addEventListener('click', onEndTurn);
  if (selectedUid !== null) {
    root.querySelectorAll('.combatant.enemy').forEach((enemyEl, index) => {
      if (combat.enemies[index].alive) enemyEl.classList.add('targetable');
    });
  }
}

function onCardClicked(handIndex) {
  const combat = run.combat;
  const instance = combat.hand[handIndex];
  if (!instance || combat.over) return;
  sfx.unlock();
  if (!canPlay(run, instance)) {
    toast(stage, 'Not enough Air');
    return;
  }
  const def = cardDef(instance);
  if (def.target === 'enemy') {
    selectedUid = selectedUid === instance.uid ? null : instance.uid;
    sfx.click();
    render();
    if (selectedUid !== null) toast(stage, `Choose a target for ${def.name}`);
    return;
  }
  selectedUid = null;
  playCard(run, handIndex, null);
  afterEngine();
}

function onEnemyClicked(enemyIndex) {
  const combat = run.combat;
  if (selectedUid === null || combat.over) return;
  const handIndex = combat.hand.findIndex((card) => card.uid === selectedUid);
  const enemy = combat.enemies[enemyIndex];
  if (handIndex < 0 || !enemy.alive) return;
  selectedUid = null;
  playCard(run, handIndex, enemy);
  afterEngine();
}

function onEndTurn() {
  if (run.combat.over) return;
  selectedUid = null;
  sfx.click();
  endTurn(run);
  afterEngine();
}

function afterEngine() {
  const combat = run.combat;
  render();
  processEvents();
  if (combat.over) {
    setTimeout(afterCombat, combat.won ? 950 : 1150);
  }
}

function anchorFor(target) {
  if (target === 'player') return screenEl.querySelector('[data-hero]');
  const index = run.combat.enemies.indexOf(target);
  return screenEl.querySelector(`[data-enemy="${index}"]`);
}

function processEvents() {
  const events = drainEvents(run.combat);
  let delay = 0;
  for (const event of events) {
    if (event.type === 'log') {
      logLines.push(event.text);
      const logEl = screenEl.querySelector('#combat-log');
      if (logEl) logEl.innerHTML = logLines.slice(-4).map((line) => `<div>${escapeHtml(line)}</div>`).join('');
    } else if (event.type === 'damage') {
      const kind = event.kind === 'venom' ? 'venom' : event.amount >= 16 ? 'big' : 'dmg';
      floatNumber(stage, anchorFor(event.target), event.amount === 0 ? '0' : `-${event.amount}`, kind, delay);
      const anchor = anchorFor(event.target);
      if (anchor && event.amount > 0) {
        anchor.classList.remove('hit');
        void anchor.offsetWidth;
        anchor.classList.add('hit');
      }
      if (event.kind === 'venom') sfx.venom();
      else if (event.amount >= 16) sfx.bigHit();
      else if (event.amount > 0) sfx.hit();
      delay += 130;
    } else if (event.type === 'blocked') {
      floatNumber(stage, anchorFor(event.target), `Blocked ${event.amount}`, 'blocked', delay);
      sfx.block();
      delay += 90;
    } else if (event.type === 'block') {
      floatNumber(stage, anchorFor(event.target), `+${event.amount} Block`, 'blocked', delay);
    } else if (event.type === 'heal') {
      floatNumber(stage, anchorFor(event.target), `+${event.amount}`, 'heal', delay);
    } else if (event.type === 'status') {
      const label = { venom: 'Venom', exposed: 'Exposed', weak: 'Weak', might: 'Might', barbs: 'Barbs', regen: 'Regen' }[event.status];
      floatNumber(stage, anchorFor(event.target), `${label} ${event.amount}`, 'info', delay);
      delay += 80;
    } else if (event.type === 'play') {
      sfx.cardPlay();
    } else if (event.type === 'draw') {
      sfx.draw();
    } else if (event.type === 'kill') {
      sfx.death();
    } else if (event.type === 'gold') {
      floatNumber(stage, anchorFor('player'), `+${event.amount} shells`, 'heal', delay);
      sfx.gold();
    } else if (event.type === 'energy') {
      floatNumber(stage, anchorFor('player'), `+${event.amount} Air`, 'info', delay);
    } else if (event.type === 'power') {
      floatNumber(stage, anchorFor('player'), 'Power!', 'info', delay);
      sfx.relic();
    }
  }
}

/* ---------------- overlays: deck, help, pick-a-card ---------------- */
function openOverlay(mode) {
  overlayMode = mode;
  overlayEl.hidden = false;
  if (mode.kind === 'help') {
    overlayEl.replaceChildren(el(`
    <div class="overlay-panel panel" role="dialog" aria-label="How to play">
      <div class="overlay-head"><h2>How to Dive</h2>
        <button class="btn small ghost" id="ov-close" type="button">Close (Esc)</button></div>
      <div class="help-cols">
        <div>
          <h3>The descent</h3>
          <p>Chart a path down three acts of branching rooms — fights, elites, shops, rest pockets,
          strange events — each act ending in a boss. Win and the observatory sleeps; fall and the
          sea keeps your deck.</p>
          <h3>Combat</h3>
          <p>Each turn you draw 5 cards and refill your <b>Air</b> (energy). Click a card to play it;
          attacks ask for a target — click the enemy. Enemies telegraph their <b>intent</b> above
          their heads: a sword means damage is coming, so Block, Weaken, or kill them first.</p>
          <h3>Statuses</h3>
          <p><span class="kw kw-venom">Venom</span> ticks damage every turn.
          <span class="kw kw-exposed">Exposed</span> makes attacks land 50% harder.
          <span class="kw kw-weak">Weak</span> blunts attacks by 25%.
          <span class="kw kw-might">Might</span> adds damage to every hit.
          <span class="kw kw-barbs">Barbs</span> wound attackers back.
          <span class="kw kw-block">Block</span> soaks attack damage for one turn.</p>
        </div>
        <div>
          <h3>Build a deck</h3>
          <p>After each fight, draft 1 of 3 cards — or skip to stay lean. Three archetypes lurk in
          the pool: <b>Venom</b> (stack poison, stall, watch), <b>Barbs</b> (Block and spines),
          and <b>Current</b> (draw cards, gain Air, play half your deck). Relics bend the rules;
          rest sites heal or upgrade a card forever.</p>
          <h3>Keys</h3>
          <p><kbd>1</kbd>–<kbd>9</kbd> select a card · <kbd>Space</kbd>/<kbd>E</kbd> end turn ·
          <kbd>D</kbd> deck · <kbd>H</kbd> help · <kbd>M</kbd> mute · <kbd>Esc</kbd> cancel/close.
          Hover anything with a dotted outline — relics, intents, statuses — for its story.</p>
          <h3>Seeds</h3>
          <p>Every descent is one seed (shown on the title and endings). Add <b>?seed=your-words</b>
          to the address to replay the same sea.</p>
        </div>
      </div>
    </div>`));
  } else {
    const isPick = mode.kind === 'pick';
    const cards = run.deck
      .filter((instance) => !isPick || mode.filter(instance))
      .slice()
      .sort((a, b) => cardDef(a).type.localeCompare(cardDef(b).type) || cardDef(a).name.localeCompare(cardDef(b).name));
    const panel = el(`
    <div class="overlay-panel panel" role="dialog" aria-label="${escapeHtml(isPick ? mode.title : 'Your deck')}">
      <div class="overlay-head">
        <h2>${escapeHtml(isPick ? mode.title : `Your Deck (${run.deck.length} cards)`)}</h2>
        <button class="btn small ghost" id="ov-close" type="button">Close (Esc)</button>
      </div>
      <div class="deck-grid"></div>
    </div>`);
    const grid = panel.querySelector('.deck-grid');
    if (!cards.length) grid.innerHTML = '<p style="padding:30px">No cards qualify.</p>';
    for (const instance of cards) {
      const card = cardElement(run, instance, { pickable: isPick });
      if (isPick) card.addEventListener('click', () => mode.onPick(instance));
      grid.appendChild(card);
    }
    overlayEl.replaceChildren(panel);
  }
  overlayEl.querySelector('#ov-close').addEventListener('click', closeOverlay);
}

function closeOverlay() {
  overlayMode = null;
  overlayEl.hidden = true;
  overlayEl.replaceChildren();
}

overlayEl.addEventListener('click', (event) => {
  if (event.target === overlayEl && overlayMode?.kind !== 'pick') closeOverlay();
});

/* ---------------- top bar & keyboard ---------------- */
document.getElementById('btn-deck').addEventListener('click', () => { sfx.unlock(); openOverlay({ kind: 'deck' }); });
document.getElementById('btn-help').addEventListener('click', () => { sfx.unlock(); openOverlay({ kind: 'help' }); });
const soundBtn = document.getElementById('btn-sound');
function refreshSoundIcon() {
  soundBtn.querySelector('[data-icon]').innerHTML = icon(isMuted() ? 'mute' : 'sound');
}
soundBtn.addEventListener('click', () => { toggleMute(); refreshSoundIcon(); });

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (overlayMode && overlayMode.kind !== 'pick') closeOverlay();
    else if (selectedUid !== null) { selectedUid = null; render(); }
    return;
  }
  if (overlayMode) return;
  const key = event.key.toLowerCase();
  if (key === 'd') openOverlay({ kind: 'deck' });
  else if (key === 'h') openOverlay({ kind: 'help' });
  else if (key === 'm') { toggleMute(); refreshSoundIcon(); }
  else if (run.screen === 'combat' && (key === 'e' || event.key === ' ')) {
    event.preventDefault();
    onEndTurn();
  } else if (run.screen === 'combat' && /^[1-9]$/.test(key)) {
    onCardClicked(Number(key) - 1);
  } else if (run.screen === 'title' && event.key === 'Enter') {
    startDescent();
  }
});
document.addEventListener('pointerdown', () => sfx.unlock(), { once: true });

/* ---------------- stage scaling & bubbles ---------------- */
function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

const bubbleCanvas = document.getElementById('bubbles');
const bubbleCtx = bubbleCanvas.getContext('2d');
let bubbles = [];
function sizeBubbles() {
  bubbleCanvas.width = window.innerWidth;
  bubbleCanvas.height = window.innerHeight;
  bubbles = Array.from({ length: 70 }, () => ({
    x: Math.random() * bubbleCanvas.width,
    y: Math.random() * bubbleCanvas.height,
    r: 1 + Math.random() * 4.2,
    speed: 0.25 + Math.random() * 0.9,
    wobble: Math.random() * Math.PI * 2,
  }));
}
window.addEventListener('resize', sizeBubbles);
sizeBubbles();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function animateBubbles() {
  bubbleCtx.clearRect(0, 0, bubbleCanvas.width, bubbleCanvas.height);
  for (const bubble of bubbles) {
    bubble.y -= bubble.speed;
    bubble.wobble += 0.02;
    if (bubble.y < -8) { bubble.y = bubbleCanvas.height + 8; bubble.x = Math.random() * bubbleCanvas.width; }
    const x = bubble.x + Math.sin(bubble.wobble) * 6;
    bubbleCtx.beginPath();
    bubbleCtx.arc(x, bubble.y, bubble.r, 0, Math.PI * 2);
    bubbleCtx.strokeStyle = 'rgba(190,245,230,0.4)';
    bubbleCtx.lineWidth = 1;
    bubbleCtx.stroke();
    bubbleCtx.beginPath();
    bubbleCtx.arc(x - bubble.r * 0.3, bubble.y - bubble.r * 0.3, bubble.r * 0.28, 0, Math.PI * 2);
    bubbleCtx.fillStyle = 'rgba(230,255,248,0.55)';
    bubbleCtx.fill();
  }
  if (!reducedMotion) requestAnimationFrame(animateBubbles);
}
animateBubbles();

bindTooltips(stage);
refreshSoundIcon();
render();
