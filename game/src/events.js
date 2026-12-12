// Strange rooms: the observatory remembers its keepers. Each event offers
// choices with visible stakes; effects are applied by screens.js through the
// run API (heal, gold, cards, relics, upgrades, max HP).

export const EVENTS = [
  {
    id: 'drowned-shrine', art: 'shrine', title: 'The Drowned Shrine',
    text: 'A brass shrine stands upright on the silt, candles somehow still burning inside their glass. '
      + 'An offering bowl holds shells from a hundred descents. The inscription reads: '
      + '“What the sea lends, the sea remembers.”',
    choices: [
      { label: 'Leave an offering', detail: 'Pay 40 shells. Heal 18 HP.', effect: { gold: -40, heal: 18 }, needsGold: 40 },
      { label: 'Take the shells', detail: 'Gain 70 shells. Lose 8 HP to the shrine’s teeth.', effect: { gold: 70, hp: -8 } },
      { label: 'Bow and swim on', detail: 'Nothing happens. The candles watch you go.', effect: {} },
    ],
  },
  {
    id: 'singing-wreck', art: 'wreck', title: 'The Singing Wreck',
    text: 'A courier ship rests nose-down in the kelp, its cargo hold sighing with the current. '
      + 'Something glints in the dark between the crates — and something else is breathing in there.',
    choices: [
      { label: 'Pry open the hold', detail: 'Gain a random relic. Lose 10 HP.', effect: { relic: true, hp: -10 } },
      { label: 'Strip the rigging', detail: 'Gain 55 shells.', effect: { gold: 55 } },
      { label: 'Leave it singing', detail: 'Heal 8 HP in the quiet water.', effect: { heal: 8 } },
    ],
  },
  {
    id: 'old-whale', art: 'whale', title: 'The Old Whale',
    text: 'A whale older than the observatory drifts beside you, one eye level with your lamp. '
      + 'Barnacles on her flank spell, almost, a word. She waits to see what kind of diver you are.',
    choices: [
      { label: 'Scrape the barnacles gently', detail: 'Raise max HP by 8 and heal 8.', effect: { maxHp: 8, heal: 8 } },
      { label: 'Trade a story for a song', detail: 'Upgrade a random card in your deck.', effect: { upgradeRandom: true } },
      { label: 'Swim in her shadow', detail: 'Gain 35 shells the current brings you.', effect: { gold: 35 } },
    ],
  },
  {
    id: 'coral-garden', art: 'garden', title: 'The Coral Garden',
    text: 'Coral has grown over a reading room, turning shelves into reefs. Books swell and burst '
      + 'like slow fruit. One volume is still legible: a manual of pressure and patience.',
    choices: [
      { label: 'Study the manual', detail: 'Upgrade a card of your choice.', effect: { upgradeChoice: true } },
      { label: 'Eat the glass fruit', detail: 'Heal 14 HP. It tastes of libraries.', effect: { heal: 14 } },
      { label: 'Harvest the coral', detail: 'Gain 60 shells. Lose 6 HP to the spines.', effect: { gold: 60, hp: -6 } },
    ],
  },
  {
    id: 'pressure-mirror', art: 'mirror', title: 'The Pressure Mirror',
    text: 'A mirror of black glass hangs in a doorway that leads nowhere. Your reflection wears '
      + 'the same brass helm — but its deck is thinner, and its eyes are hungrier.',
    choices: [
      { label: 'Trade a memory', detail: 'Remove a card from your deck.', effect: { removeChoice: true } },
      { label: 'Copy your reflection', detail: 'Duplicate a random card in your deck.', effect: { duplicateRandom: true } },
      { label: 'Cover the glass', detail: 'Gain 30 shells. Do not look back.', effect: { gold: 30 } },
    ],
  },
  {
    id: 'keepers-cache', art: 'cache', title: 'The Keeper’s Cache',
    text: 'A locker stencilled with the observatory crest. Inside: spare air, a waxed chart, '
      + 'and a note in a steady hand — “For whoever comes down after me. Mind the third bell.”',
    choices: [
      { label: 'Take the air and chart', detail: 'Heal 12 HP and gain 40 shells.', effect: { heal: 12, gold: 40 } },
      { label: 'Take only the note', detail: 'Gain a random rare card.', effect: { rareCard: true } },
      { label: 'Leave it for the next diver', detail: 'Raise max HP by 5. Some debts pay themselves.', effect: { maxHp: 5 } },
    ],
  },
];
