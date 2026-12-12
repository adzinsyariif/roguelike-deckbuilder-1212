// Relics: salvaged wonders that bend the rules of a run. Combat and state
// check for relic ids at the moments named in each description, so a relic
// is pure data here — id, name, art key, and the promise it makes.

export const RELICS = [
  { id: 'brass-compass', name: 'Brass Compass', art: 'compass',
    desc: 'At the start of each combat, draw 1 extra card.' },
  { id: 'spare-air-tank', name: 'Spare Air Tank', art: 'tank',
    desc: 'Gain 1 extra Air on the first turn of each combat.' },
  { id: 'shark-tooth', name: 'Shark Tooth', art: 'tooth',
    desc: 'Your attacks deal +1 damage.' },
  { id: 'singing-conch', name: 'Singing Conch', art: 'conch',
    desc: 'Heal 6 HP after each combat.' },
  { id: 'lead-boots', name: 'Lead Boots', art: 'boots',
    desc: 'Start each combat with 8 Block.' },
  { id: 'venom-vial', name: 'Venom Vial', art: 'vial',
    desc: 'Enemies start each combat with 3 Venom.' },
  { id: 'tide-chart', name: 'Tide Chart', art: 'chart',
    desc: 'Card rewards offer 4 choices instead of 3.' },
  { id: 'drowned-bell', name: 'Drowned Bell', art: 'bell',
    desc: 'The first card you play each combat costs 0 Air.' },
  { id: 'coral-heart', name: 'Coral Heart', art: 'heart',
    desc: 'Raise max HP by 12 and heal 12, right now.' },
  { id: 'gilded-hook', name: 'Gilded Hook', art: 'hook',
    desc: 'Gain 40% more shells from combat.' },
  { id: 'black-pearl', name: 'Black Pearl', art: 'pearl',
    desc: 'Start each combat with 1 Might.' },
  { id: 'storm-lantern-relic', name: 'Storm Lantern', art: 'lantern',
    desc: 'At the start of your turn, deal 3 damage to a random enemy.' },
  { id: 'dragnet', name: 'Dragnet', art: 'net',
    desc: 'Whenever you Exhaust a card, draw 1 card.' },
  { id: 'iron-anchor', name: 'Iron Anchor', art: 'anchor',
    desc: 'Your Block no longer expires at the start of your turn. It halves instead.' },
  { id: 'diving-mask', name: 'Diving Mask', art: 'mask',
    desc: 'See one room deeper: elite and boss rewards always include a rare card.' },
  { id: 'observatory-key', name: 'Observatory Key', art: 'key',
    desc: 'Shops charge you 25% less for everything.' },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((relic) => [relic.id, relic]));
