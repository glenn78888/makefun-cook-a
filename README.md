# Tidekeep Kitchen

A cooking game for the browser: a night shift in a small kitchen on a sea stack. Orders land on a board,
the larder is lined along the counter, and you stack each dish layer by layer, plate it up and serve it
before the customer loses patience.

Everything is drawn in code on a 2D canvas - no pictures, no fonts, no libraries, no network.

## Playing it

The game is plain static files under `game/`, with no build step. Serve the folder and open it in desktop
Chrome:

```
node serve.ts          # then open http://localhost:8080
```

(It is served over http rather than opened as a file, because a browser will not load ES modules from a
`file://` page.)

- Click a larder bin, or press `1`-`0`, to put an ingredient on the prep plate.
- Click a ticket to choose which dish you are building.
- A patty and an egg have to be cooked: they go on the grill or in the pan and come off when they are ready.
- When the stack on the prep plate matches the ticket, the dish is plated up on the pass. Click it, or press
  space, to serve it.
- Stack the layers in the order the ticket prints and the dish is a perfect stack, worth half again as much.
- The shift lasts two minutes. When the clock runs out, the night comes to and you can work another shift.

## The repository

| path | what it is |
| --- | --- |
| `main.ts` | the hand-in: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` |
| `vendor/makefun-game.ts` | make.fun's dossier library, the kit's copy unchanged |
| `serve.ts` | a static server for `game/`, for playing it locally |
| `game/index.html` | the page |
| `game/src/` | the game: one file for each job (see below) |
| `screenshots/` | four renders of the game, taken by `tools/shots.mjs` |
| `tools/` | the tools that made the build: the screenshots, a self-test of the rules, the hand-in and the comparison |

The game's own source:

| file | job |
| --- | --- |
| `game/src/main.js` | the loop, the mouse and the keyboard |
| `game/src/state.js` | the shift: the orders, the plate, the burners, the score |
| `game/src/recipes.js` | the larder and the cookbook |
| `game/src/layout.js` | where everything sits on the counter |
| `game/src/kitchen.js` | the room, the bins, the burners, the plates |
| `game/src/food.js` | the food, drawn in code |
| `game/src/hud.js` | the shift bar, the order board, the title and the results |
| `game/src/audio.js` | the sounds of the kitchen, made with the Web Audio API |
| `game/src/random.js` | the seeded shuffle the shift is decided by |

## Working on it

```
node tools/selftest.mjs        # plays a few dishes through the game's own rules
node tools/shots.mjs           # takes the screenshots in screenshots/
node tools/handin.mjs out      # writes the hand-in (game/, screenshots/, dossier.json) to out/
node tools/compare.mjs out out2  # says whether two hand-ins are the same bytes
```
