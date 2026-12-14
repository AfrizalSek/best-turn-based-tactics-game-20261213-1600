# GERILYA NUSANTARA — 8 Unit · 6 Medan · 3 Mode · 3 Peta

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/AfrizalSek/best-turn-based-tactics-game-20261213-1600/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/AfrizalSek/best-turn-based-tactics-game-20261213-1600/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

Entry for the make.fun bounty [Make the best turn-based tactics game](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600).

Turn-based tactics on a layered isometric board of forest, village,
rice fields, river and bamboo bridge — every terrain choice matters. Eight named units with distinct
silhouettes: Pejuang, Kurir Pos, Tabib and Penembak Runduk against
Patroli, Penjaga, Pengintai and Komandan. Terrain changes the plan —
forest gives cover, rice fields slow movement, the bridge is a choke
point. Every enemy telegraphs its intent before it moves, and every
attack opens a preview with damage, hit chance, and exactly why the
shot might miss (cover, distance). Abilities combine: the Tabib heals
allies, the Kurir Pos sends a Surat Kilat so a moved ally can move
again, the Pejuang hits harder when wounded.

## How to play

- **Tap/click** the active unit's blue tiles to move, red-ringed enemies to preview an attack
- **⚔ SERANG!** confirms the previewed attack; **SELESAI GILIRAN** ends the activation
- Turn order is shown at the top; enemy intents are listed in the panel
- Modes: **KAMPANYE** (3 maps), **SKIRMISH**, **HARIAN** (daily seed)
- Works in landscape and portrait, mouse, keyboard and touch

## Run it

```
node serve.ts   # http://localhost:8080
node test.mjs   # logic tests: seeded battles finish win/lose cleanly
```

Static files only, no network, no build step. `main.ts` hands the game
in by copying `game/` and `screenshots/` to `/output` and writing
`dossier.json` with the kit's `buildDossier`.

## Structure

- `game/src/rng.js` — seeded deterministic random
- `game/src/maps.js` — 6 terrain types and 3 campaign maps
- `game/src/units.js` — 8 unit classes and combining abilities
- `game/src/state.js` — battle state, turn order, terrain-cost movement
- `game/src/preview.js` — attack preview: damage, hit %, miss reasons
- `game/src/ai.js` — visible enemy intents and enemy actions
- `game/src/render.js` — layered isometric rendering and HUD
- `game/src/main.js` — input (touch + mouse) and game start
