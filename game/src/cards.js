// The card pool. A card is data: cost, type, rarity, target, art key, the
// text the player reads, and a list of effect ops that combat.js interprets.
// Three build-around archetypes run through the pool:
//   VENOM  — stack poison, then watch the sea do the work
//   BARBS  — grow Block and coral spines, let enemies break themselves
//   CURRENT— draw cards, gain Air, play half your deck in one turn
// Upgraded copies (from rest sites and events) carry their own text and ops.

const kw = (word, cls) => `<span class="kw kw-${cls}">${word}</span>`;

export const CARDS = [
  /* ---- starter ---- */
  { id: 'harpoon-jab', name: 'Harpoon Jab', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', art: 'harpoon',
    text: 'Deal <b>6</b> damage.', fx: [{ dmg: 6 }],
    up: { text: 'Deal <b>9</b> damage.', fx: [{ dmg: 9 }] } },
  { id: 'bulkhead', name: 'Bulkhead', cost: 1, type: 'skill', rarity: 'starter', target: 'none', art: 'shield',
    text: `Gain <b>5</b> ${kw('Block', 'block')}.`, fx: [{ block: 5 }],
    up: { text: `Gain <b>8</b> ${kw('Block', 'block')}.`, fx: [{ block: 8 }] } },
  { id: 'brine-splash', name: 'Brine Splash', cost: 0, type: 'attack', rarity: 'starter', target: 'enemy', art: 'venom',
    text: `Apply <b>2</b> ${kw('Venom', 'venom')}.`, fx: [{ venom: 2 }],
    up: { text: `Apply <b>4</b> ${kw('Venom', 'venom')}.`, fx: [{ venom: 4 }] } },

  /* ---- common attacks ---- */
  { id: 'grappling-hook', name: 'Grappling Hook', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'hook',
    text: `Deal <b>5</b> damage. Apply <b>1</b> ${kw('Exposed', 'exposed')}.`, fx: [{ dmg: 5 }, { exposed: 1 }],
    up: { text: `Deal <b>7</b> damage. Apply <b>2</b> ${kw('Exposed', 'exposed')}.`, fx: [{ dmg: 7 }, { exposed: 2 }] } },
  { id: 'twin-fins', name: 'Twin Fins', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'wave',
    text: 'Deal <b>4</b> damage <b>twice</b>.', fx: [{ hits: [4, 4] }],
    up: { text: 'Deal <b>5</b> damage <b>twice</b>.', fx: [{ hits: [5, 5] }] } },
  { id: 'anchor-drop', name: 'Anchor Drop', cost: 2, type: 'attack', rarity: 'common', target: 'enemy', art: 'anchor',
    text: `Deal <b>14</b> damage. Gain <b>4</b> ${kw('Block', 'block')}.`, fx: [{ dmg: 14 }, { block: 4 }],
    up: { text: `Deal <b>18</b> damage. Gain <b>6</b> ${kw('Block', 'block')}.`, fx: [{ dmg: 18 }, { block: 6 }] } },
  { id: 'coral-spike', name: 'Coral Spike', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'coral',
    text: `Deal <b>7</b> damage. Gain <b>2</b> ${kw('Barbs', 'barbs')}.`, fx: [{ dmg: 7 }, { barbs: 2 }],
    up: { text: `Deal <b>9</b> damage. Gain <b>3</b> ${kw('Barbs', 'barbs')}.`, fx: [{ dmg: 9 }, { barbs: 3 }] } },
  { id: 'undertow', name: 'Undertow', cost: 1, type: 'attack', rarity: 'common', target: 'all', art: 'current',
    text: `Deal <b>5</b> damage to <b>ALL</b> enemies. Apply <b>1</b> ${kw('Weak', 'weak')}.`, fx: [{ dmg: 5 }, { weak: 1 }],
    up: { text: `Deal <b>7</b> damage to <b>ALL</b> enemies. Apply <b>1</b> ${kw('Weak', 'weak')}.`, fx: [{ dmg: 7 }, { weak: 1 }] } },
  { id: 'eel-lash', name: 'Eel Lash', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', art: 'storm',
    text: `Deal <b>3</b> damage. ${kw('Draw', 'draw')} <b>1</b> card.`, fx: [{ dmg: 3 }, { draw: 1 }],
    up: { text: `Deal <b>5</b> damage. ${kw('Draw', 'draw')} <b>1</b> card.`, fx: [{ dmg: 5 }, { draw: 1 }] } },
  { id: 'blood-in-water', name: 'Blood in the Water', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'blood',
    text: `Deal <b>6</b> damage. If the enemy has ${kw('Venom', 'venom')}, deal <b>6</b> more.`,
    fx: [{ dmg: 6 }, { dmgIfVenom: 6 }],
    up: { text: `Deal <b>8</b> damage. If the enemy has ${kw('Venom', 'venom')}, deal <b>8</b> more.`,
      fx: [{ dmg: 8 }, { dmgIfVenom: 8 }] } },

  /* ---- common skills ---- */
  { id: 'reef-wall', name: 'Reef Wall', cost: 1, type: 'skill', rarity: 'common', target: 'none', art: 'coral',
    text: `Gain <b>7</b> ${kw('Block', 'block')}.`, fx: [{ block: 7 }],
    up: { text: `Gain <b>10</b> ${kw('Block', 'block')}.`, fx: [{ block: 10 }] } },
  { id: 'deep-breath', name: 'Deep Breath', cost: 0, type: 'skill', rarity: 'common', target: 'none', art: 'pressure',
    text: `Gain <b>1</b> Air. ${kw('Exhaust', 'exhaust')}.`, fx: [{ energy: 1 }, { exhaust: true }],
    up: { text: `Gain <b>2</b> Air. ${kw('Exhaust', 'exhaust')}.`, fx: [{ energy: 2 }, { exhaust: true }] } },
  { id: 'chart-the-dark', name: 'Chart the Dark', cost: 1, type: 'skill', rarity: 'common', target: 'none', art: 'lantern',
    text: `${kw('Draw', 'draw')} <b>2</b> cards.`, fx: [{ draw: 2 }],
    up: { text: `${kw('Draw', 'draw')} <b>3</b> cards.`, fx: [{ draw: 3 }] } },
  { id: 'ink-cloud', name: 'Ink Cloud', cost: 1, type: 'skill', rarity: 'common', target: 'all', art: 'tentacle',
    text: `Apply <b>2</b> ${kw('Weak', 'weak')} to <b>ALL</b> enemies. Gain <b>4</b> ${kw('Block', 'block')}.`,
    fx: [{ weak: 2 }, { block: 4 }],
    up: { text: `Apply <b>3</b> ${kw('Weak', 'weak')} to <b>ALL</b> enemies. Gain <b>6</b> ${kw('Block', 'block')}.`,
      fx: [{ weak: 3 }, { block: 6 }] } },
  { id: 'toxic-bloom', name: 'Toxic Bloom', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', art: 'venom',
    text: `Apply <b>5</b> ${kw('Venom', 'venom')}.`, fx: [{ venom: 5 }],
    up: { text: `Apply <b>8</b> ${kw('Venom', 'venom')}.`, fx: [{ venom: 8 }] } },
  { id: 'salvage', name: 'Salvage', cost: 0, type: 'skill', rarity: 'common', target: 'none', art: 'pearl',
    text: `Gain <b>14</b> shells. ${kw('Exhaust', 'exhaust')}.`, fx: [{ gold: 14 }, { exhaust: true }],
    up: { text: `Gain <b>24</b> shells. ${kw('Exhaust', 'exhaust')}.`, fx: [{ gold: 24 }, { exhaust: true }] } },
  { id: 'kelp-wrap', name: 'Kelp Wrap', cost: 1, type: 'skill', rarity: 'common', target: 'none', art: 'kelp',
    text: `Gain <b>2</b> ${kw('Regen', 'barbs')} and <b>5</b> ${kw('Block', 'block')}.`, fx: [{ regen: 2 }, { block: 5 }],
    up: { text: `Gain <b>3</b> ${kw('Regen', 'barbs')} and <b>7</b> ${kw('Block', 'block')}.`, fx: [{ regen: 3 }, { block: 7 }] } },

  /* ---- uncommon ---- */
  { id: 'riptide', name: 'Riptide', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', art: 'wave',
    text: `Deal <b>10</b> damage to <b>ALL</b> enemies. ${kw('Draw', 'draw')} <b>1</b> card.`, fx: [{ dmg: 10 }, { draw: 1 }],
    up: { text: `Deal <b>13</b> damage to <b>ALL</b> enemies. ${kw('Draw', 'draw')} <b>2</b> cards.`, fx: [{ dmg: 13 }, { draw: 2 }] } },
  { id: 'pressure-lance', name: 'Pressure Lance', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'pressure',
    text: `Deal <b>12</b> damage. Damage ignores ${kw('Block', 'block')}.`, fx: [{ dmg: 12, pierce: true }],
    up: { text: `Deal <b>16</b> damage. Damage ignores ${kw('Block', 'block')}.`, fx: [{ dmg: 16, pierce: true }] } },
  { id: 'flurry-of-fins', name: 'Flurry of Fins', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'wave',
    text: 'Deal <b>3</b> damage <b>4</b> times.', fx: [{ hits: [3, 3, 3, 3] }],
    up: { text: 'Deal <b>4</b> damage <b>4</b> times.', fx: [{ hits: [4, 4, 4, 4] }] } },
  { id: 'venom-sac', name: 'Venom Sac', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy', art: 'venom',
    text: `Double the enemy's ${kw('Venom', 'venom')}. ${kw('Exhaust', 'exhaust')}.`, fx: [{ doubleVenom: true }, { exhaust: true }],
    up: { cost: 0, text: `Double the enemy's ${kw('Venom', 'venom')}. ${kw('Exhaust', 'exhaust')}.`, fx: [{ doubleVenom: true }, { exhaust: true }] } },
  { id: 'glass-spines', name: 'Glass Spines', cost: 1, type: 'skill', rarity: 'uncommon', target: 'none', art: 'coral',
    text: `Gain <b>4</b> ${kw('Barbs', 'barbs')}.`, fx: [{ barbs: 4 }],
    up: { text: `Gain <b>6</b> ${kw('Barbs', 'barbs')}.`, fx: [{ barbs: 6 }] } },
  { id: 'iron-hull', name: 'Iron Hull', cost: 2, type: 'skill', rarity: 'uncommon', target: 'none', art: 'shield',
    text: `Gain <b>14</b> ${kw('Block', 'block')}.`, fx: [{ block: 14 }],
    up: { text: `Gain <b>19</b> ${kw('Block', 'block')}.`, fx: [{ block: 19 }] } },
  { id: 'second-wind', name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', target: 'none', art: 'current',
    text: `${kw('Draw', 'draw')} <b>2</b> cards. Gain <b>1</b> Air. ${kw('Exhaust', 'exhaust')}.`,
    fx: [{ draw: 2 }, { energy: 1 }, { exhaust: true }],
    up: { text: `${kw('Draw', 'draw')} <b>3</b> cards. Gain <b>1</b> Air. ${kw('Exhaust', 'exhaust')}.`,
      fx: [{ draw: 3 }, { energy: 1 }, { exhaust: true }] } },
  { id: 'siren-song', name: 'Siren Song', cost: 1, type: 'skill', rarity: 'uncommon', target: 'all', art: 'song',
    text: `Apply <b>2</b> ${kw('Exposed', 'exposed')} and <b>1</b> ${kw('Weak', 'weak')} to <b>ALL</b> enemies.`,
    fx: [{ exposed: 2 }, { weak: 1 }],
    up: { text: `Apply <b>3</b> ${kw('Exposed', 'exposed')} and <b>2</b> ${kw('Weak', 'weak')} to <b>ALL</b> enemies.`,
      fx: [{ exposed: 3 }, { weak: 2 }] } },
  { id: 'brass-knuckles', name: 'Brass Knuckles', cost: 1, type: 'skill', rarity: 'uncommon', target: 'none', art: 'helm',
    text: `Gain <b>2</b> ${kw('Might', 'might')}.`, fx: [{ might: 2 }],
    up: { text: `Gain <b>3</b> ${kw('Might', 'might')}.`, fx: [{ might: 3 }] } },
  { id: 'net-and-trident', name: 'Net & Trident', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'net',
    text: `Deal <b>9</b> damage. Apply <b>2</b> ${kw('Weak', 'weak')} and <b>2</b> ${kw('Exposed', 'exposed')}.`,
    fx: [{ dmg: 9 }, { weak: 2 }, { exposed: 2 }],
    up: { text: `Deal <b>12</b> damage. Apply <b>2</b> ${kw('Weak', 'weak')} and <b>3</b> ${kw('Exposed', 'exposed')}.`,
      fx: [{ dmg: 12 }, { weak: 2 }, { exposed: 3 }] } },
  { id: 'abyssal-gaze', name: 'Abyssal Gaze', cost: 0, type: 'skill', rarity: 'uncommon', target: 'enemy', art: 'eye',
    text: `Apply <b>3</b> ${kw('Exposed', 'exposed')}. ${kw('Exhaust', 'exhaust')}.`, fx: [{ exposed: 3 }, { exhaust: true }],
    up: { text: `Apply <b>4</b> ${kw('Exposed', 'exposed')}. ${kw('Exhaust', 'exhaust')}.`, fx: [{ exposed: 4 }, { exhaust: true }] } },
  { id: 'tide-pool', name: 'Tide Pool', cost: 1, type: 'skill', rarity: 'uncommon', target: 'none', art: 'wave',
    text: `Heal <b>5</b> HP. Gain <b>5</b> ${kw('Block', 'block')}.`, fx: [{ heal: 5 }, { block: 5 }],
    up: { text: `Heal <b>8</b> HP. Gain <b>7</b> ${kw('Block', 'block')}.`, fx: [{ heal: 8 }, { block: 7 }] } },

  /* ---- powers ---- */
  { id: 'pressure-suit', name: 'Pressure Suit', cost: 2, type: 'power', rarity: 'uncommon', target: 'none', art: 'helm',
    text: `At the start of your turn, gain <b>4</b> ${kw('Block', 'block')}.`, fx: [{ power: 'pressure-suit', amount: 4 }],
    up: { cost: 1, text: `At the start of your turn, gain <b>4</b> ${kw('Block', 'block')}.`, fx: [{ power: 'pressure-suit', amount: 4 }] } },
  { id: 'favorable-current', name: 'Favorable Current', cost: 1, type: 'power', rarity: 'uncommon', target: 'none', art: 'current',
    text: `At the start of your turn, ${kw('draw', 'draw')} <b>1</b> extra card.`, fx: [{ power: 'favorable-current', amount: 1 }],
    up: { cost: 0, text: `At the start of your turn, ${kw('draw', 'draw')} <b>1</b> extra card.`, fx: [{ power: 'favorable-current', amount: 1 }] } },
  { id: 'venom-glands', name: 'Venom Glands', cost: 1, type: 'power', rarity: 'uncommon', target: 'none', art: 'venom',
    text: `Your ${kw('Venom', 'venom')} deals <b>+2</b> damage each tick.`, fx: [{ power: 'venom-glands', amount: 2 }],
    up: { text: `Your ${kw('Venom', 'venom')} deals <b>+3</b> damage each tick.`, fx: [{ power: 'venom-glands', amount: 3 }] } },
  { id: 'coral-armor', name: 'Coral Armor', cost: 2, type: 'power', rarity: 'rare', target: 'none', art: 'coral',
    text: `Gain <b>3</b> ${kw('Barbs', 'barbs')}. Whenever you gain ${kw('Block', 'block')}, gain <b>1</b> more.`,
    fx: [{ barbs: 3 }, { power: 'coral-armor', amount: 1 }],
    up: { cost: 1, text: `Gain <b>3</b> ${kw('Barbs', 'barbs')}. Whenever you gain ${kw('Block', 'block')}, gain <b>1</b> more.`,
      fx: [{ barbs: 3 }, { power: 'coral-armor', amount: 1 }] } },
  { id: 'storm-lantern', name: 'Storm Lantern', cost: 2, type: 'power', rarity: 'rare', target: 'none', art: 'lantern',
    text: 'At the start of your turn, deal <b>4</b> damage to <b>ALL</b> enemies.', fx: [{ power: 'storm-lantern', amount: 4 }],
    up: { text: 'At the start of your turn, deal <b>6</b> damage to <b>ALL</b> enemies.', fx: [{ power: 'storm-lantern', amount: 6 }] } },
  { id: 'kraken-heart', name: 'Kraken Heart', cost: 3, type: 'power', rarity: 'rare', target: 'none', art: 'tentacle',
    text: `Gain <b>1</b> extra Air at the start of each turn. Gain <b>2</b> ${kw('Might', 'might')}.`,
    fx: [{ power: 'kraken-heart', amount: 1 }, { might: 2 }],
    up: { cost: 2, text: `Gain <b>1</b> extra Air at the start of each turn. Gain <b>2</b> ${kw('Might', 'might')}.`,
      fx: [{ power: 'kraken-heart', amount: 1 }, { might: 2 }] } },

  /* ---- rare ---- */
  { id: 'maelstrom', name: 'Maelstrom', cost: 3, type: 'attack', rarity: 'rare', target: 'all', art: 'wave',
    text: `Deal <b>16</b> damage to <b>ALL</b> enemies. Apply <b>4</b> ${kw('Venom', 'venom')} to <b>ALL</b> enemies.`,
    fx: [{ dmg: 16 }, { venom: 4 }],
    up: { text: `Deal <b>20</b> damage to <b>ALL</b> enemies. Apply <b>6</b> ${kw('Venom', 'venom')} to <b>ALL</b> enemies.`,
      fx: [{ dmg: 20 }, { venom: 6 }] } },
  { id: 'leviathan-bite', name: 'Leviathan Bite', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', art: 'blood',
    text: `Deal <b>18</b> damage. Heal HP equal to the damage dealt. ${kw('Exhaust', 'exhaust')}.`,
    fx: [{ dmg: 18, lifesteal: true }, { exhaust: true }],
    up: { text: `Deal <b>24</b> damage. Heal HP equal to the damage dealt. ${kw('Exhaust', 'exhaust')}.`,
      fx: [{ dmg: 24, lifesteal: true }, { exhaust: true }] } },
  { id: 'drown-the-light', name: 'Drown the Light', cost: 2, type: 'skill', rarity: 'rare', target: 'all', art: 'eye',
    text: `Apply <b>6</b> ${kw('Venom', 'venom')} and <b>2</b> ${kw('Weak', 'weak')} to <b>ALL</b> enemies.`,
    fx: [{ venom: 6 }, { weak: 2 }],
    up: { text: `Apply <b>9</b> ${kw('Venom', 'venom')} and <b>2</b> ${kw('Weak', 'weak')} to <b>ALL</b> enemies.`,
      fx: [{ venom: 9 }, { weak: 2 }] } },
  { id: 'sunken-treasure', name: 'Sunken Treasure', cost: 1, type: 'skill', rarity: 'rare', target: 'none', art: 'pearl',
    text: `${kw('Draw', 'draw')} <b>3</b> cards. Gain <b>2</b> Air. ${kw('Exhaust', 'exhaust')}.`,
    fx: [{ draw: 3 }, { energy: 2 }, { exhaust: true }],
    up: { cost: 0, text: `${kw('Draw', 'draw')} <b>3</b> cards. Gain <b>2</b> Air. ${kw('Exhaust', 'exhaust')}.`,
      fx: [{ draw: 3 }, { energy: 2 }, { exhaust: true }] } },
  { id: 'hull-crusher', name: 'Hull Crusher', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', art: 'anchor',
    text: `Deal damage equal to your ${kw('Block', 'block')} plus <b>8</b>.`, fx: [{ dmgFromBlock: 8 }],
    up: { text: `Deal damage equal to your ${kw('Block', 'block')} plus <b>14</b>.`, fx: [{ dmgFromBlock: 14 }] } },
  { id: 'echo-of-the-deep', name: 'Echo of the Deep', cost: 1, type: 'skill', rarity: 'rare', target: 'none', art: 'song',
    text: `Gain <b>3</b> ${kw('Might', 'might')} and <b>3</b> ${kw('Barbs', 'barbs')}.`, fx: [{ might: 3 }, { barbs: 3 }],
    up: { text: `Gain <b>4</b> ${kw('Might', 'might')} and <b>4</b> ${kw('Barbs', 'barbs')}.`, fx: [{ might: 4 }, { barbs: 4 }] } },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((card) => [card.id, card]));

export function starterDeck() {
  return [
    'harpoon-jab', 'harpoon-jab', 'harpoon-jab', 'harpoon-jab',
    'bulkhead', 'bulkhead', 'bulkhead', 'bulkhead',
    'brine-splash', 'brine-splash',
  ].map((id) => makeCard(id));
}

let instanceCounter = 0;
export function makeCard(id, upgraded = false) {
  instanceCounter += 1;
  return { uid: instanceCounter, id, upgraded };
}

export function cardDef(instance) {
  return CARD_BY_ID[instance.id];
}

export function cardCost(instance) {
  const def = cardDef(instance);
  if (instance.upgraded && def.up && def.up.cost !== undefined) return def.up.cost;
  return def.cost;
}

export function cardText(instance) {
  const def = cardDef(instance);
  return instance.upgraded && def.up ? def.up.text : def.text;
}

export function cardFx(instance) {
  const def = cardDef(instance);
  return instance.upgraded && def.up ? def.up.fx : def.fx;
}

export function rewardPool(rarity) {
  return CARDS.filter((card) => card.rarity === rarity);
}
