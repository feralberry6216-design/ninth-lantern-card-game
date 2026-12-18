# 🏮 The Ninth Lantern

![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)
![rank](https://make.fun/badge/best-card-game-20261218-0000/feralberry6216-design/ninth-lantern-card-game/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/feralberry6216-design/ninth-lantern-card-game/reward.svg)

A duelling card game for [make.fun](https://make.fun/c/best-card-game-20261218-0000)'s
"Make the best card game" bounty. You face the Warden of the night market across a
lantern-lit table: snuff its 30 ♥ before your own 26 ♥ gutter out.

## How it plays

- **Four suits, told by shape and colour** — ▲ Ember beats ✚ Thorn, Thorn beats
  ≋ Tide, Tide beats Ember; ★ Star is wild.
- **Read the intent** — the Warden telegraphs its next card face-up. Answer with
  the counter suit for +3 power on a strike or guard.
- **Resonance** — chain one suit in a turn and each next card gains +2, up to +4.
- **Allies stay on the table** and strike every turn; shields, poison, card draw
  and ember tricks round out a 20-card pool (32-card decks).
- Mouse or keys **1–7** to play, **⏎** end turn, **R** restart, **M** mute.
  Synthesised WebAudio chimes per suit; no assets, no network.

## Run it

```sh
node serve.ts          # game/ on http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

Static files under `game/` (split by job: `cards.js`, `state.js`, `ai.js`,
`render.js`, `audio.js`, `shots.js`, `main.js`); `main.ts` hands the game and
`screenshots/` in with the vendored make.fun dossier library. MIT licensed.
