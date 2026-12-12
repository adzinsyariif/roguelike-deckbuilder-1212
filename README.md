# TIDEBOUND — Descent of the Brass Diver

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/adzinsyariif/roguelike-deckbuilder-1212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/adzinsyariif/roguelike-deckbuilder-1212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder at the bottom of the sea. You are the brass diver,
descending through three drowned acts of a sunken observatory — the Sunlit
Shallows, the Kelp Graveyard, and the Pressure Dark — drafting a deck of
harpoons, venom and coral as you go.

## The game

- **Branching descent map** — eight rows of rooms per act (fights, elites,
  shops, rest pockets, strange events, treasure) braiding down to a boss.
- **Telegraphed combat** — enemies show their intent before they strike.
  Spend Air to play cards, Block the blows you cannot dodge, and stack
  Venom, Exposed, Weak, Might and Barbs into plans.
- **40 cards, three archetypes** — Venom (poison and patience), Barbs
  (Block and coral spines), Current (draw, gain Air, play half your deck).
- **16 relics** that bend the rules, card upgrades at rest sites, a hermit
  crab who buys memories, and events that remember what you chose.
- **Seeded runs** — every descent is one seed; add `?seed=your-words` to
  replay the same sea. Keyboard and mouse, synthesized WebAudio sound,
  zero network requests, zero image files: every creature is inline SVG.

## Play it

Serve the `game/` folder with any static server, or:

```sh
node serve.ts   # then open http://localhost:8080
```

## Layout

- `game/index.html` + `game/style.css` — the page and the deep-sea brass look
- `game/src/cards.js` — the 40-card pool as data (effects are ops)
- `game/src/enemies.js` — bestiary, move patterns, intents, the three acts
- `game/src/combat.js` — the turn engine: Air, statuses, Barbs, powers
- `game/src/state.js` — run state, seeded map generation, rewards, shop
- `game/src/events.js` — the strange rooms
- `game/src/relics.js` — 16 rule-bending relics
- `game/src/art.js` — every picture in the game, drawn as SVG code
- `game/src/render.js` / `screens.js` / `main.js` — DOM rendering and input
- `game/src/shots.js` — the deterministic screenshot scenes (`?shot=cover`)
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` via the kit's `buildDossier`

MIT licensed. Built for the make.fun roguelike deckbuilder bounty.
