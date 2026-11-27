# GOBBLE RUN — The Great Turkey Escape

[![Best Turkey Escape Game](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/oponopon31/turkey-run-game-01-v1/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/oponopon31/turkey-run-game-01-v1/reward.svg)](https://make.fun/c/turkey-run-game-01)

A turkey escape game for the [turkey escape game competition](https://make.fun/c/turkey-run-game-01).
Thanksgiving dinner is tonight and the farmer is coming. Run 2,200 m through
the farmyard, the cornfield and the kitchen — and slip through the Forest Gate
to freedom.

## Play

Serve `game/` with any static server, or run `node serve.ts` and open
http://localhost:8080 in a desktop browser. No network request, no build step.

- **Up / W / Space** jump (double-jump)
- **Down / S** slide under the carving knives, hide in the haystacks
- **Shift** dash (stamina bar)
- **P** pause, **M** mute, **R** restart
- Mouse: click Start, How to Play, and Run Again

## The escape

1. **Farmyard** — dawn. Jump the fences, dodge the rolling pumpkins.
2. **Barn & Cornfield** — day. More knives, more pumpkins, golden feathers.
3. **Kitchen** — dusk. Past the oven, knives flying thick and fast.
4. **Forest Gate** — 2,200 m. Slip through and you are free.

The farmer chases from behind — stumble and he closes in; dash, hide, and
grab corn to push him back. Three hearts: a hit costs one, and if he catches
you, it is dinner. Corn is +25, a golden feather is 6 seconds of speed and
invincibility.

## Build

Plain JavaScript and canvas, no library, no network. Sound is WebAudio
oscillators only. `main.ts` (Node 22) copies `game/` and `screenshots/` to
`/output` and writes `/output/dossier.json` with `buildDossier` from
`vendor/makefun-game.ts`.
