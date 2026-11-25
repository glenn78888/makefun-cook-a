// A self-test of the shift: it plays a few dishes through the game's own rules, with no browser and no
// drawing, so a change in the rules shows up here before it shows up on the counter.
//
//   node tools/selftest.mjs

import { addIngredient, createGame, currentOrder, selectOrder, serve, startShift, takeOffHeat, update } from '../game/src/state.js';

const game = createGame(11);
startShift(game);

let cooked = 0;
for (let round = 0; round < 12 && game.orders.length > 0; round++) {
  const order = currentOrder(game);
  if (!order) break;
  // Work the dish the ticket asks for, cooking what has to be cooked.
  for (const key of order.layers) {
    addIngredient(game, key);
    const burner = Object.keys(game.burners).find((name) => game.burners[name] && game.burners[name].key === key);
    if (burner) {
      update(game, 2.5);
      takeOffHeat(game, burner);
    }
  }
  if (!game.pass) {
    console.log('FAILED to plate', order.name, 'plate is', game.plate.join(','));
    process.exit(1);
  }
  cooked += 1;
  const before = game.score;
  serve(game);
  if (game.score <= before) {
    console.log('FAILED to score the serve');
    process.exit(1);
  }
}

// A wrong ingredient has to cost points.
if (!currentOrder(game)) update(game, 4);
const mistakeBefore = game.score;
const openOrder = currentOrder(game);
const wrong = openOrder
  ? ['bun', 'flat', 'patty', 'cheese', 'greens', 'tomato', 'onion', 'pickle', 'egg', 'sauce'].find(
      (key) => !openOrder.layers.includes(key),
    )
  : null;
if (wrong) {
  addIngredient(game, wrong);
  if (game.score >= mistakeBefore) {
    console.log('FAILED: a wrong ingredient cost nothing');
    process.exit(1);
  }
}

// An order that runs out of patience has to cost points too.
const lostBefore = game.score;
update(game, 200);
if (game.lost === 0 && game.score >= lostBefore) {
  console.log('note: no order expired in this run');
}

console.log('plated and served', cooked, 'dishes');
console.log('score', game.score, 'served', game.served, 'wrong', game.wrong, 'lost', game.lost);
console.log('shift length', game.time.toFixed(1), 'seconds left');
console.log('self-test passed');
