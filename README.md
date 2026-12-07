# best-point-and-click-game-20261206-2000

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Sanderbondd/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Sanderbondd/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Clockwork Garden — a point-and-click tale

Wren, apprentice to clockmaker Master Aldous, wakes at midnight to a town
holding its breath: the Great Clock hasn't ticked in a hundred nights, and the
festival lanterns won't light until it's wound again. Explore three rooms — the
warm workshop, the moonlit garden, and the clock tower's brass heart — pick up
what the story hides, and talk to Bramble, the brass owl who remembers
everything and gives nothing away for free.

The puzzles are solved from the story, not by combining everything with
everything: a brass key hidden where the fern grows, oil for a rusted tower
door, a moonpetal traded to an owl for the missing crank handle, and a clock
that wants a gear, oil, and one good turn — in that order. Bramble remembers
what you've done and changes what he says; wrong combinations get a real
answer, never silence.

An entry for make.fun's "Make the best point and click game" bounty.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server and open http://localhost:8080). No network, no build step, no
libraries — plain canvas and vanilla JS, with sounds synthesised by WebAudio.

| Action | Input |
| --- | --- |
| Walk | Click the floor |
| Look / use / talk | Click a thing (Wren walks there first, then uses it) |
| Use an item on a thing | Click the item in your pockets, then click the thing |
| Advance dialogue | Click anywhere while a line is showing |
| Mute | M |

## The story, in ten seconds

Find the cogwheel Master Aldous hid in the workshop, oil the rusted tower
door, trade a moonpetal to Bramble for the crank handle, then fit the gear,
oil the mechanism, seat the crank, and turn it before dawn. Eight steps, one
owl, and a clock that forgot how to tick.

## Layout

- `game/index.html` — the page; `game/src/` holds the game, one file per job:
  `config.js` (tunables and palette), `state.js` (the world and its flags),
  `scenes.js` (the three rooms and their hotspots), `puzzles.js` (what every
  click does), `dialogue.js` (the typewriter dialogue box), `inventory.js`
  (pockets and item icons), `input.js` (pointer and keyboard),
  `audio.js` (synthesised sounds), `render.js` (canvas, rooms, characters,
  HUD and screens), `shots.js` (deterministic screenshot scenes),
  `main.js` (boot and the game loop).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.
- `shots.json` — the four deterministic screenshot scenes
  (`?shot=garden|workshop|tower|dawn`).

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
