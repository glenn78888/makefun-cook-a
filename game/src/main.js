// Tidekeep Kitchen: the loop, the mouse and the keyboard.
//
// The cook works with the mouse (click a larder bin, a ticket, a burner, the pass) or with the keyboard
// (1-0 for the bins, space to serve, arrows to pick a ticket, R to work another shift).

import { addIngredient, createGame, selectOrder, serve, setupShot, startShift, takeOffHeat, update } from './state.js';
import { GRILL, HEIGHT, PAN, PASS, PREP, WIDTH, binRect, ticketRect } from './layout.js';
import { BIN_ORDER } from './recipes.js';
import { drawBurners, drawLarder, drawPass, drawPrep, drawRoom } from './kitchen.js';
import { drawBoard, drawResults, drawTitle, drawToast, drawTopBar } from './hud.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? '1') || 1;
const shot = Number(params.get('shot') ?? '0') || 0;

const game = createGame(seed);
if (shot) setupShot(game, shot);

/** Where the pointer is, in stage coordinates. */
function stagePoint(event) {
  const box = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - box.left) / box.width) * WIDTH,
    y: ((event.clientY - box.top) / box.height) * HEIGHT,
  };
}

/** Whether a point is inside a rectangle. */
function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

/** Whether a point is inside a circle. */
function inCircle(point, circle) {
  const dx = point.x - circle.x;
  const dy = (point.y - circle.y) / 0.7;
  return dx * dx + dy * dy <= circle.r * circle.r;
}

/** Runs an action and gives it the right sound: a chop, a bell or a knock. */
function act(action) {
  const before = { score: game.score, served: game.served, wrong: game.wrong };
  action();
  if (game.wrong > before.wrong) sfx('bad');
  else if (game.served > before.served) sfx('serve');
  else if (game.score < before.score) sfx('bad');
  else sfx('chop');
}

/** What a click on the stage does. */
function onClick(point) {
  if (game.screen === 'title' || game.screen === 'results') {
    startShift(game);
    sfx('bell');
    return;
  }
  for (let i = 0; i < 3; i++) {
    if (inside(point, ticketRect(i))) {
      selectOrder(game, i);
      sfx('chop');
      return;
    }
  }
  for (let i = 0; i < BIN_ORDER.length; i++) {
    if (inside(point, binRect(i))) {
      act(() => addIngredient(game, BIN_ORDER[i]));
      return;
    }
  }
  if (inside(point, GRILL)) {
    act(() => takeOffHeat(game, 'grill'));
    return;
  }
  if (inside(point, PAN)) {
    act(() => takeOffHeat(game, 'pan'));
    return;
  }
  if (inCircle(point, PASS)) {
    act(() => serve(game));
  }
}

canvas.addEventListener('mousedown', (event) => {
  onClick(stagePoint(event));
});

canvas.addEventListener('mousemove', (event) => {
  const point = stagePoint(event);
  let over = false;
  for (let i = 0; i < BIN_ORDER.length && !over; i++) over = inside(point, binRect(i));
  if (!over) over = inside(point, GRILL) || inside(point, PAN);
  if (!over) over = inCircle(point, PASS) || inCircle(point, PREP);
  for (let i = 0; i < 3 && !over; i++) over = inside(point, ticketRect(i));
  canvas.style.cursor = over ? 'pointer' : 'default';
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === ' ' || key === 'Enter') {
    if (game.screen === 'play') {
      act(() => serve(game));
    } else {
      startShift(game);
      sfx('bell');
    }
    event.preventDefault();
    return;
  }
  if (key === 'r' || key === 'R') {
    if (game.screen === 'results') {
      startShift(game);
      sfx('bell');
    }
    return;
  }
  if (key === 'ArrowLeft' || key === 'ArrowRight') {
    if (game.screen !== 'play' || game.orders.length === 0) return;
    const step = key === 'ArrowRight' ? 1 : -1;
    const next = (game.active + step + game.orders.length) % game.orders.length;
    selectOrder(game, next);
    sfx('chop');
    event.preventDefault();
    return;
  }
  const digit = '1234567890'.indexOf(key);
  if (digit >= 0) {
    if (game.screen !== 'play') {
      startShift(game);
      sfx('bell');
      return;
    }
    act(() => addIngredient(game, BIN_ORDER[digit]));
  }
});

/** Draws one frame of the kitchen. */
function draw(clock) {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  drawRoom(ctx, game, clock);
  drawLarder(ctx, game, clock);
  drawBurners(ctx, game, clock);
  drawPrep(ctx, game, clock);
  drawPass(ctx, game, clock);
  drawTopBar(ctx, game, clock);
  drawBoard(ctx, game, clock);
  drawToast(ctx, game);
  if (game.screen === 'title') drawTitle(ctx, game, clock);
  if (game.screen === 'results') drawResults(ctx, game, clock);
}

let last = 0;
function frame(now) {
  const seconds = now / 1000;
  const dt = last === 0 ? 0 : Math.min(0.05, seconds - last);
  last = seconds;
  if (!shot) update(game, dt);
  draw(seconds);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
