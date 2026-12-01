# Lantern Keeper

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/oliversmith74928-oss/arcade-game-20261201/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/oliversmith74928-oss/arcade-game-20261201/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

An original single-screen arcade game for the [make.fun best arcade game bounty](https://make.fun/bounty/best-arcade-game-20261201-2000).

You are the Lantern Keeper in a dark night garden. Catch the golden fireflies with your lantern's light — but the ember-moths hunt that same light, and one touch snuffs a lantern. You have three.

## How to play

- **Move:** WASD / arrow keys / mouse — the lantern chases your cursor.
- **Catch fireflies:** +10 points each. Chain catches to raise your combo multiplier, up to ×8.
- **Ember wisps:** rare, fast, worth 50 × combo — but they fly where the moths hunt. Risk vs. reward.
- **Flare (Space or click):** scares every nearby moth away. It costs 25 points and resets your combo, so spend it only when the swarm closes in.
- **A firefly that winks out uncaught breaks your chain** — chase the far one and the near one may cost you ×8.
- **Waves:** every 8 catches the wave rises — moths get faster and more numerous.
- **Lives:** 3 lanterns. Lose one when a moth touches you (you get a brief flash of invincibility). Lose all three and the game is over.
- **Pause:** P · **Instant restart:** R

## Run it

No build step, no network requests — plain static files under `game/`. Serve the folder and open it in a desktop browser:

```sh
node serve.ts   # then open http://localhost:8080
```

Or hand it in with the kit's program:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `game/index.html` — the page; `game/style.css` — page chrome
- `game/js/main.js` — boot and frame loop
- `game/js/game.js` — rules: states, waves, scoring, collisions, flare
- `game/js/render.js` — everything the eye sees (garden, HUD, screens)
- `game/js/entities.js` — fireflies, ember-moths, particles
- `game/js/input.js` — keyboard + mouse
- `game/js/audio.js` — synthesized WebAudio blips (no audio files)
- `game/js/config.js` — all tuning knobs in one place
- `screenshots/` — real browser renders of the game
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see [LICENSE](LICENSE).
