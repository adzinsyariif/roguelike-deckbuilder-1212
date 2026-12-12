// Screens outside combat: title, the branching map, card rewards, the shop,
// rest sites, strange events, treasure, and the two endings. Each builder
// returns a DOM node; main.js wires the buttons through the actions object.

import { el, escapeHtml, cardElement } from './render.js';
import { icon, heroArt, relicArt, eventArt } from './art.js';
import { actOf, reachableNodes, nodeById } from './state.js';
import { RELIC_BY_ID } from './relics.js';
import { BOSSES } from './enemies.js';

const NODE_LABELS = {
  fight: 'Fight', elite: 'Elite', event: 'Mystery', rest: 'Rest',
  shop: 'Shop', treasure: 'Treasure', boss: 'Boss',
};

export function titleScreen(run, { onStart, onHelp }) {
  const wrap = el(`
  <div id="title-wrap">
    <div id="title-art">${heroArt()}</div>
    <h1 id="title-name">TIDEBOUND</h1>
    <div id="title-tag">Descent of the Brass Diver</div>
    <p id="title-blurb">A roguelike deckbuilder at the bottom of the sea. Chart a branching descent
      through three drowned acts, draft a deck of harpoons, venom and coral, salvage relics from
      the observatory — and mind the third bell.</p>
    <div id="title-actions">
      <button class="btn" id="btn-start" type="button">Begin the Descent</button>
      <button class="btn ghost" id="btn-how" type="button">How to Play</button>
    </div>
    <div id="seed-line">Seed ${escapeHtml(run.seedText)} · every seed charts a different sea</div>
    <div id="title-features">
      <span><b>40</b> cards · 3 archetypes</span>
      <span><b>16</b> relics</span>
      <span><b>3</b> acts · 3 bosses</span>
      <span><b>∞</b> descents</span>
    </div>
  </div>`);
  wrap.querySelector('#btn-start').addEventListener('click', onStart);
  wrap.querySelector('#btn-how').addEventListener('click', onHelp);
  return wrap;
}

export function mapScreen(run, { onNode }) {
  const act = actOf(run);
  const reachable = new Set(reachableNodes(run).map((node) => node.id));
  const current = run.currentNodeId ? nodeById(run, run.currentNodeId) : null;
  const boss = BOSSES[run.actIndex];

  const edges = [];
  for (const node of run.map.nodes) {
    for (const nextId of node.next) {
      const target = nodeById(run, nextId);
      const walked = current && (node.done || node.id === current.id) && (target.done || target.id === current.id);
      edges.push(`<line x1="${node.x * 100}%" y1="${(1 - node.y) * 84 + 9}%" x2="${target.x * 100}%" y2="${(1 - target.y) * 84 + 9}%"
        stroke="${walked ? 'rgba(232,179,75,0.85)' : 'rgba(87,230,201,0.32)'}" stroke-width="${walked ? 3.4 : 2.4}"
        stroke-dasharray="${walked ? 'none' : '5 6'}" stroke-linecap="round"/>`);
    }
  }

  const wrap = el(`
  <div id="map-wrap">
    <div id="map-head">
      <div>
        <h2 class="screen-title" style="text-align:left">${escapeHtml(act.name)}</h2>
        <div style="color:rgba(217,244,236,0.75);font-size:15px;margin-top:3px">${escapeHtml(act.flavor)}</div>
      </div>
      <div id="map-legend">
        ${['fight', 'elite', 'event', 'rest', 'shop', 'treasure'].map((kind) =>
          `<span>${icon(kind)}${NODE_LABELS[kind]}</span>`).join('')}
      </div>
    </div>
    <div id="map-board">
      <svg id="map-edges" aria-hidden="true">${edges.join('')}</svg>
    </div>
    <div id="map-foot">
      <span>${current ? 'Choose your next room — the glowing ones are within reach.' : 'Choose where to make your first dive.'}</span>
      <span>Boss below: <b style="color:#ffb59d">${escapeHtml(boss.name)}</b>, ${escapeHtml(boss.title)}</span>
    </div>
  </div>`);

  const board = wrap.querySelector('#map-board');
  for (const node of run.map.nodes) {
    const isCurrent = current && node.id === current.id;
    const isReachable = reachable.has(node.id) && !isCurrent;
    const button = el(`
      <button type="button" class="map-node${node.kind === 'boss' ? ' boss' : ''}${node.done && !isCurrent ? ' done' : ''}${isCurrent ? ' current' : ''}${isReachable ? ' reachable' : ''}"
        style="left:${node.x * 100}%;top:${(1 - node.y) * 84 + 9}%"
        ${isReachable ? '' : 'disabled'}
        aria-label="${NODE_LABELS[node.kind]} room, row ${node.row + 1}${isReachable ? ', reachable' : ''}">
        ${icon(node.kind === 'fight' ? 'fight' : node.kind)}
        ${node.kind === 'boss' || isReachable ? `<span class="node-label">${node.kind === 'boss' ? escapeHtml(boss.name) : NODE_LABELS[node.kind]}</span>` : ''}
      </button>`);
    if (isReachable) button.addEventListener('click', () => onNode(node));
    board.appendChild(button);
  }
  return wrap;
}

export function rewardScreen(run, { onCard, onSkip, onRelic }) {
  const reward = run.pendingReward;
  const wrap = el(`
  <div class="choice-wrap">
    <h2 class="screen-title">${escapeHtml(reward.title)}</h2>
    <p class="screen-sub">${escapeHtml(reward.subtitle)}</p>
    <div class="reward-loot">
      ${reward.gold ? `<span class="loot-chip">${icon('shell')}+${reward.gold} shells</span>` : ''}
      ${reward.healed ? `<span class="loot-chip">${icon('heart')}+${reward.healed} HP</span>` : ''}
    </div>
    <div class="choice-row" id="reward-row"></div>
    <div class="choice-foot">
      ${reward.cards ? '<button class="btn ghost" id="btn-skip" type="button">Skip the card</button>' : ''}
    </div>
  </div>`);
  const row = wrap.querySelector('#reward-row');
  if (reward.relics) {
    for (const id of reward.relics) {
      const relic = RELIC_BY_ID[id];
      const offer = el(`
        <div class="relic-offer panel" tabindex="0" role="button" aria-label="Take relic ${escapeHtml(relic.name)}">
          <div class="relic-big">${relicArt(relic.art)}</div>
          <h3>${escapeHtml(relic.name)}</h3>
          <p>${escapeHtml(relic.desc)}</p>
        </div>`);
      offer.addEventListener('click', () => onRelic(id));
      row.appendChild(offer);
    }
  }
  if (reward.cards) {
    for (const instance of reward.cards) {
      const card = cardElement(run, instance, { pickable: true });
      card.addEventListener('click', () => onCard(instance));
      row.appendChild(card);
    }
    wrap.querySelector('#btn-skip').addEventListener('click', onSkip);
  }
  return wrap;
}

export function shopScreen(run, { onBuyCard, onBuyRelic, onRemove, onLeave }) {
  const shop = run.shop;
  const wrap = el(`
  <div class="choice-wrap" style="padding-top:22px">
    <h2 class="screen-title">The Salvage Stall</h2>
    <p class="screen-sub">A hermit crab in a diving bell trades in cards, relics and forgetting.
      You carry <b style="color:#f6cd72">${run.gold} shells</b>.</p>
    <div class="shop-shelf" id="shop-cards"></div>
    <div class="shop-services">
      <div class="service panel" id="shop-relics"></div>
      <div class="service panel">
        <h3>Forget a Card</h3>
        <p>The crab snips one card from your deck and eats the memory. A thinner deck draws its best cards more often.</p>
        <button class="btn small" id="btn-remove" type="button" ${shop.removeUsed || run.gold < shop.removePrice ? 'disabled' : ''}>
          ${shop.removeUsed ? 'Already forgotten' : `Remove — ${shop.removePrice} shells`}
        </button>
      </div>
      <div class="service panel">
        <h3>Back to the Dark</h3>
        <p>The crab waves a claw. “Mind the third bell, brass one.”</p>
        <button class="btn small ghost" id="btn-leave" type="button">Leave the stall</button>
      </div>
    </div>
  </div>`);
  const shelf = wrap.querySelector('#shop-cards');
  for (const offer of shop.cards) {
    const card = cardElement(run, offer.card, { pickable: !offer.sold, price: offer.sold ? null : offer.price, sold: offer.sold });
    if (!offer.sold) card.addEventListener('click', () => onBuyCard(offer));
    shelf.appendChild(card);
  }
  const relicBox = wrap.querySelector('#shop-relics');
  relicBox.innerHTML = '<h3>Relics</h3>';
  if (!shop.relics.length) relicBox.innerHTML += '<p>The crab has nothing left but shells.</p>';
  for (const offer of shop.relics) {
    const relic = RELIC_BY_ID[offer.id];
    const row = el(`
      <div style="display:flex;gap:12px;align-items:center;text-align:left;margin-top:10px;${offer.sold ? 'opacity:0.45' : ''}">
        <span class="relic-chip" style="width:46px;height:46px;flex-basis:46px">${relicArt(relic.art)}</span>
        <div style="flex:1">
          <b style="font-family:var(--display);color:var(--parchment)">${escapeHtml(relic.name)}</b>
          <div style="font-size:13px;color:rgba(217,244,236,0.8);line-height:1.4">${escapeHtml(relic.desc)}</div>
        </div>
        <button class="btn small" type="button" ${offer.sold || run.gold < offer.price ? 'disabled' : ''}>
          ${offer.sold ? 'Sold' : offer.price}
        </button>
      </div>`);
    if (!offer.sold) row.querySelector('button').addEventListener('click', () => onBuyRelic(offer));
    relicBox.appendChild(row);
  }
  wrap.querySelector('#btn-remove').addEventListener('click', onRemove);
  wrap.querySelector('#btn-leave').addEventListener('click', onLeave);
  return wrap;
}

export function restScreen(run, { onHeal, onUpgrade }) {
  const healAmount = Math.round(run.maxHp * 0.3);
  const wrap = el(`
  <div class="choice-wrap">
    <h2 class="screen-title">A Pocket of Air</h2>
    <p class="screen-sub">An upturned diving bell traps a bubble of breathable dark.
      You can rest here — or work on your gear by lantern light.</p>
    <div class="choice-row">
      <div class="relic-offer panel" id="rest-heal" tabindex="0" role="button">
        <div class="relic-big">${relicArt('heart')}</div>
        <h3>Rest</h3>
        <p>Heal <b>${healAmount} HP</b> (30% of your max). Currently ${run.hp} / ${run.maxHp}.</p>
      </div>
      <div class="relic-offer panel" id="rest-upgrade" tabindex="0" role="button">
        <div class="relic-big">${relicArt('key')}</div>
        <h3>Smith</h3>
        <p>Upgrade a card in your deck, permanently. Upgraded cards hit harder, block more, or cost less Air.</p>
      </div>
    </div>
  </div>`);
  wrap.querySelector('#rest-heal').addEventListener('click', onHeal);
  wrap.querySelector('#rest-upgrade').addEventListener('click', onUpgrade);
  return wrap;
}

export function eventScreen(run, { onChoice }) {
  const event = run.event;
  const wrap = el(`
  <div class="choice-wrap" style="padding-top:20px">
    <h2 class="screen-title" style="font-size:36px">${escapeHtml(event.title)}</h2>
    <div class="event-art">${eventArt(event.art)}</div>
    <p class="event-text">${escapeHtml(event.text)}</p>
    <div class="event-choices"></div>
  </div>`);
  const list = wrap.querySelector('.event-choices');
  event.choices.forEach((choice, index) => {
    const disabled = choice.needsGold && run.gold < choice.needsGold;
    const button = el(`
      <button type="button" class="event-choice" ${disabled ? 'disabled' : ''}>
        <b>${escapeHtml(choice.label)}</b>
        <small>${escapeHtml(choice.detail)}${disabled ? ` (you have ${run.gold} shells)` : ''}</small>
      </button>`);
    button.addEventListener('click', () => onChoice(index));
    list.appendChild(button);
  });
  return wrap;
}

export function endScreen(run, won, { onRestart }) {
  const stats = run.stats;
  const wrap = el(`
  <div class="choice-wrap">
    <div style="width:210px;height:176px;${won ? '' : 'filter:grayscale(0.7) brightness(0.75)'}">${heroArt()}</div>
    <h2 class="screen-title" style="font-size:54px">${won ? 'The Observatory Sleeps' : 'The Sea Keeps You'}</h2>
    <p class="screen-sub" style="max-width:680px;line-height:1.6">
      ${won
        ? 'The third bell rings once, softly, and stops. You rise through three acts of dark with a deck full of stories and a helm full of light.'
        : `Your lamp gutters at ${escapeHtml(actOf(run).short)}. Somewhere above, the tide goes out without you. The next diver will find your cards in the silt.`}
    </p>
    <div class="end-stats">
      <div class="end-stat panel"><div class="num">${run.floor}</div><div class="lbl">Rooms cleared</div></div>
      <div class="end-stat panel"><div class="num">${stats.kills}</div><div class="lbl">Creatures sunk</div></div>
      <div class="end-stat panel"><div class="num">${run.deck.length}</div><div class="lbl">Cards in deck</div></div>
      <div class="end-stat panel"><div class="num">${run.relics.length}</div><div class="lbl">Relics salvaged</div></div>
      <div class="end-stat panel"><div class="num">${stats.damageDealt}</div><div class="lbl">Damage dealt</div></div>
    </div>
    <div class="choice-foot">
      <button class="btn" id="btn-again" type="button">Dive Again — New Seed</button>
    </div>
    <div id="seed-line">Seed ${escapeHtml(run.seedText)}</div>
  </div>`);
  wrap.querySelector('#btn-again').addEventListener('click', onRestart);
  return wrap;
}
