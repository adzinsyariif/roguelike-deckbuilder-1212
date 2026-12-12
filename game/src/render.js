// Rendering: turns run state into DOM. Cards, combatants, intents, status
// chips, the descent rail, floating damage numbers and tooltips live here.
// Screens (title, map, shop…) are in screens.js; input wiring is in main.js.

import { cardDef, cardText } from './cards.js';
import { effectiveCost, currentMove, livingEnemies } from './combat.js';
import { intentOf, moveDescription, ACTS } from './enemies.js';
import { RELIC_BY_ID } from './relics.js';
import { actOf, depthLabel, nodeById } from './state.js';
import { icon, heroArt, creatureArt, cardArt, relicArt, brandMark } from './art.js';

export function el(html) {
  const template = document.createElement('template');
  template.innerHTML = html.trim();
  return template.content.firstElementChild;
}

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

/* ---------------- top bar ---------------- */
export function renderTopBar(run) {
  document.getElementById('brand-mark').innerHTML = brandMark();
  document.querySelectorAll('[data-icon]').forEach((slot) => {
    slot.innerHTML = icon(slot.dataset.icon);
  });
  document.getElementById('hp-text').textContent = `${run.hp} / ${run.maxHp}`;
  document.getElementById('hp-fill').style.width = `${Math.max(0, (run.hp / run.maxHp) * 100)}%`;
  document.getElementById('gold-text').textContent = run.gold;
  document.getElementById('depth-text').textContent = run.screen === 'title'
    ? 'Surface' : depthLabel(run);
  document.getElementById('deck-count').textContent = run.deck.length;
  const bar = document.getElementById('relic-bar');
  bar.innerHTML = run.relics.map((id) => {
    const relic = RELIC_BY_ID[id];
    return `<span class="relic-chip" data-relic="${id}" tabindex="0" aria-label="${escapeHtml(relic.name)}">${relicArt(relic.art)}</span>`;
  }).join('');
}

/* ---------------- cards ---------------- */
export function cardElement(run, instance, { inHand = false, pickable = false, price = null, sold = false } = {}) {
  const def = cardDef(instance);
  const cost = run.combat && inHand ? effectiveCost(run, instance) : (instance.upgraded && def.up?.cost !== undefined ? def.up.cost : def.cost);
  const node = el(`
    <article class="card rarity-${def.rarity}${inHand ? ' in-hand' : ' static'}${pickable ? ' pickable' : ''}${sold ? ' sold' : ''}"
      tabindex="0" role="button"
      aria-label="${escapeHtml(def.name)}${instance.upgraded ? ' upgraded' : ''}, costs ${cost} Air. ${escapeHtml(cardText(instance).replace(/<[^>]+>/g, ''))}">
      <span class="cost">${cost}</span>
      <h3 class="cname">${escapeHtml(def.name)}${instance.upgraded ? ' <span class="upgraded-mark">+</span>' : ''}</h3>
      <div class="art">${cardArt(def.art, def.name)}</div>
      <div class="ctype ctype-${def.type}">${def.type}</div>
      <p class="ctext">${cardText(instance)}</p>
      ${price !== null ? `<span class="price-tag${run.gold < price ? ' cant' : ''}">${icon('shell')}${price}</span>` : ''}
    </article>`);
  node.dataset.uid = instance.uid;
  return node;
}

/* ---------------- statuses & intents ---------------- */
const STATUS_META = {
  venom: ['venom', 'Venom: takes this much damage at the start of its turn, then Venom drops by 1.'],
  exposed: ['exposed', 'Exposed: attacks against it deal 50% more damage.'],
  weak: ['weak', 'Weak: its attacks deal 25% less damage.'],
  might: ['might', 'Might: every attack hit deals this much extra damage.'],
  barbs: ['barbs', 'Barbs: attackers take this much damage back.'],
  regen: ['regen', 'Regen: heals this much at the start of its turn.'],
};

export function statusChips(combatant, powers = null) {
  const chips = [];
  for (const key of Object.keys(STATUS_META)) {
    if (combatant[key] > 0) {
      chips.push(`<span class="status-chip st-${key}" data-tip="${escapeHtml(STATUS_META[key][1])}">${icon(STATUS_META[key][0])}${combatant[key]}</span>`);
    }
  }
  if (powers) {
    const names = {
      'pressure-suit': 'Pressure Suit: gain Block each turn.',
      'favorable-current': 'Favorable Current: draw an extra card each turn.',
      'venom-glands': 'Venom Glands: Venom ticks harder.',
      'coral-armor': 'Coral Armor: Block gains are stronger.',
      'storm-lantern': 'Storm Lantern: lightning strikes all enemies each turn.',
      'kraken-heart': 'Kraken Heart: +1 Air each turn.',
    };
    for (const [id, amount] of Object.entries(powers)) {
      if (amount > 0) chips.push(`<span class="status-chip st-power" data-tip="${escapeHtml(names[id] || id)}">${icon('power')}${amount}</span>`);
    }
  }
  return chips.join('');
}

function intentBubble(enemy) {
  const move = currentMove(enemy);
  const intent = intentOf(move);
  const iconName = { attack: 'sword', calm: 'shield', buff: 'buff', debuff: 'debuff', charge: 'charge' }[intent.kind];
  const cls = intent.kind === 'calm' ? ' calm' : intent.kind === 'buff' || intent.kind === 'charge' ? ' buff' : '';
  return `<div class="intent${cls}" data-tip="${escapeHtml(moveDescription(move, enemy.name))}">${icon(iconName)}<span>${escapeHtml(intent.label)}</span></div>`;
}

function hpRow(hp, maxHp, block) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hp-row">
    ${block > 0 ? `<span class="block-badge" data-tip="Block absorbs attack damage.">${icon('shield')}${block}</span>` : ''}
    <span class="hp-track"><span class="fill" style="width:${pct}%"></span><span class="hp-num">${hp} / ${maxHp}</span></span>
  </div>`;
}

/* ---------------- combat screen ---------------- */
export function combatScreen(run, { selectedUid = null, logLines = [] } = {}) {
  const combat = run.combat;
  const act = actOf(run);
  const node = run.currentNodeId ? nodeById(run, run.currentNodeId) : null;
  const kindLabel = combat.kind === 'boss' ? combat.enemies[0].title
    : combat.kind === 'elite' ? 'Elite encounter' : 'Encounter';

  const rail = run.map.rows.map((row, index) => {
    const kinds = [...new Set(row.map((n) => n.kind))];
    const here = node && node.row === index;
    const done = node ? index < node.row : false;
    const top = 4 + (index / (run.map.rows.length - 1)) * 88;
    const kind = here ? node.kind : kinds[0];
    return `<span class="rail-dot${done ? ' done' : ''}${here ? ' here' : ''}" style="top:${top}%"
      data-tip="Row ${index + 1}: ${kinds.join(', ')}">${icon(kind === 'fight' ? 'fight' : kind)}</span>`;
  }).join('');

  const enemies = combat.enemies.map((enemy, index) => `
    <div class="combatant enemy${enemy.alive ? '' : ' dead'}" data-enemy="${index}">
      ${enemy.alive ? intentBubble(enemy) : ''}
      <div class="sprite">${creatureArt(enemy.art, enemy.name)}</div>
      <div class="nameplate">
        <div class="cname">${escapeHtml(enemy.name)}</div>
        ${hpRow(enemy.hp, enemy.maxHp, enemy.block)}
        <div class="status-row">${statusChips(enemy)}</div>
      </div>
    </div>`).join('');

  const hand = combat.hand.map((instance, index) => {
    const total = combat.hand.length;
    const tilt = total > 1 ? (index - (total - 1) / 2) * 3.4 : 0;
    // fan arc: the middle card rides highest, edges stay inside the stage
    const lift = total > 1 ? Math.abs(index - (total - 1) / 2) * 7 - 16 : -8;
    return { instance, tilt, lift };
  });

  const orbs = Array.from({ length: Math.max(combat.maxEnergy, combat.energy) }, (_, i) =>
    `<span class="orb${i < combat.energy ? '' : ' spent'}"></span>`).join('');

  const wrap = el(`
  <div id="combat-wrap">
    <div id="arena">
      <aside id="descent-rail" aria-label="Descent progress">
        <h3>Descent</h3>
        <div id="rail-track">${rail}</div>
        <div id="rail-depth">${escapeHtml(act.depth)}</div>
      </aside>
      <div id="field">
        <div id="turn-banner">
          <div class="act-line">${escapeHtml(act.name)} · Turn ${combat.turn}</div>
          <div class="fight-line">${escapeHtml(kindLabel)}</div>
        </div>
        <div id="combat-log">${logLines.slice(-4).map((line) => `<div>${escapeHtml(line)}</div>`).join('')}</div>
        <div id="hero-zone">
          <div class="combatant" data-hero="1">
            <div class="sprite">${heroArt()}</div>
            <div class="nameplate">
              <div class="cname">The Brass Diver</div>
              ${hpRow(run.hp, run.maxHp, combat.player.block)}
              <div class="status-row">${statusChips(combat.player, combat.powers)}</div>
            </div>
          </div>
        </div>
        <div id="enemy-zone">${enemies}</div>
      </div>
    </div>
    <div id="hand-zone">
      <div class="pile" data-tip="Draw pile: ${combat.drawPile.length} cards.">
        <div class="pile-card">${icon('deck')}</div>
        <div class="pile-count">${combat.drawPile.length}</div>
        <div class="pile-name">Draw</div>
      </div>
      <div id="energy-box" data-tip="Air: spend it to play cards. It refills every turn.">
        <div id="energy-orbs">${orbs}</div>
        <div id="energy-text">${combat.energy} / ${combat.maxEnergy}</div>
        <div id="energy-label">Air</div>
      </div>
      <div id="hand" role="list" aria-label="Your hand"></div>
      <div id="end-turn-box">
        <button id="btn-end-turn" class="btn" type="button">End Turn</button>
        <div id="end-turn-hint">Space / E · cards 1–${Math.min(9, combat.hand.length)}</div>
      </div>
      <div class="pile" data-tip="Discard pile: ${combat.discardPile.length} cards. Exhausted: ${combat.exhaustPile.length}.">
        <div class="pile-card">${icon('anchor')}</div>
        <div class="pile-count">${combat.discardPile.length}</div>
        <div class="pile-name">Discard</div>
      </div>
    </div>
  </div>`);

  const handEl = wrap.querySelector('#hand');
  for (const { instance, tilt, lift } of hand) {
    const card = cardElement(run, instance, { inHand: true });
    card.style.setProperty('--tilt', `${tilt}deg`);
    card.style.setProperty('--lift', `${lift}px`);
    if (effectiveCost(run, instance) > combat.energy) card.classList.add('unplayable');
    if (instance.uid === selectedUid) card.classList.add('selected');
    handEl.appendChild(card);
  }
  if (!combat.hand.length) {
    handEl.innerHTML = '<p style="color:rgba(217,244,236,0.65);font-size:16px;padding-bottom:70px">Your hand is empty — end the turn to draw.</p>';
  }
  const anyPlayable = combat.hand.some((instance) => effectiveCost(run, instance) <= combat.energy);
  if (!anyPlayable && !combat.over) wrap.querySelector('#btn-end-turn').classList.add('pulse');
  return wrap;
}

/* ---------------- floating numbers, toast, tooltip ---------------- */
export function floatNumber(stage, anchorEl, text, kind = 'dmg', delay = 0) {
  if (!anchorEl) return;
  const stageRect = stage.getBoundingClientRect();
  const rect = anchorEl.getBoundingClientRect();
  const scale = stageRect.width / 1280;
  const node = el(`<div class="float-num ${kind}">${escapeHtml(text)}</div>`);
  node.style.left = `${(rect.left - stageRect.left) / scale + rect.width / scale / 2 - 20 + (Math.random() * 36 - 18)}px`;
  node.style.top = `${(rect.top - stageRect.top) / scale + 30}px`;
  node.style.animationDelay = `${delay}ms`;
  stage.appendChild(node);
  setTimeout(() => node.remove(), 1400 + delay);
}

export function toast(stage, text) {
  stage.querySelectorAll('.toast').forEach((node) => node.remove());
  const node = el(`<div class="toast">${escapeHtml(text)}</div>`);
  stage.appendChild(node);
  setTimeout(() => node.remove(), 2600);
}

let tooltipEl = null;
export function bindTooltips(stage) {
  tooltipEl = document.getElementById('tooltip');
  stage.addEventListener('pointerover', (event) => {
    const target = event.target.closest('[data-tip], [data-relic]');
    if (!target) { tooltipEl.hidden = true; return; }
    if (target.dataset.relic) {
      const relic = RELIC_BY_ID[target.dataset.relic];
      tooltipEl.innerHTML = `<b>${escapeHtml(relic.name)}</b><br>${escapeHtml(relic.desc)}`;
    } else {
      tooltipEl.innerHTML = escapeHtml(target.dataset.tip);
    }
    const stageRect = stage.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    const scale = stageRect.width / 1280;
    tooltipEl.hidden = false;
    const left = Math.min(1280 - 316, Math.max(8, (rect.left - stageRect.left) / scale + rect.width / scale / 2 - 140));
    const top = (rect.top - stageRect.top) / scale - tooltipEl.offsetHeight - 12;
    tooltipEl.style.left = `${left}px`;
    tooltipEl.style.top = `${Math.max(66, top)}px`;
  });
  stage.addEventListener('pointerleave', () => { tooltipEl.hidden = true; });
}

export function announce(text) {
  document.getElementById('status').textContent = text;
}

export { ACTS, livingEnemies };
