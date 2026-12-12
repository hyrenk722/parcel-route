# Parcel Route — deliver the last letter before the storm

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hyrenk722/parcel-route/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hyrenk722/parcel-route/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder in the browser. You are the courier: cross
three districts on a branching route map, build your deck card by card, and
deliver the last letter to the Final Address before the Storm Front closes
the road.

## How it plays

- **Combat**: 3 Energy a turn, draw 5 cards. Foes telegraph their next move
  as an intent — Block the big hits, spend Energy before you end the turn.
  Statuses (Fragile, Tired, Soaked, Muscle, Stun), Block, Exhaust and Powers
  make cards combine into plans.
- **The route**: a branching map of rooms across Old Town, Riverside and
  Storm Hill — battles, Elites, Post Office shops, Tea Stall rests and Lost
  Parcel events — ending at the Final Address boss fight.
- **Deckbuilding**: draft 1 of 3 cards after each battle, buy cards and
  stamp relics at the Post Office, remove cards, upgrade cards at rests.
- **Controls**: mouse (click a card, then a foe) and keyboard (1–8 play
  cards, E ends the turn, D shows the deck, arrows + Enter on the map,
  M mutes). Synthesized sound effects, no audio files.

## Running it

The game is static files under `game/` with no network requests: serve the
folder with any static HTTP server and open `game/index.html` in desktop
Chrome. `node main.ts` (Node 22) hands the entry in: it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`.

Built for the [make.fun roguelike deckbuilder bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
