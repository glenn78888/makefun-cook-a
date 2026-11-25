// The night shift: the state of one shift and everything that can happen to it.
//
// A shift is one hundred and twenty seconds long. Orders land on the board three at a time, each with a
// patience clock of its own. The cook picks a ticket, stacks its layers on the prep plate and, when the
// stack is right, plates the dish up on the pass and hands it over. The burners take time, so a good cook
// starts the meat before the bread.

import { mulberry32, randInt } from './random.js';
import { DISHES, INGREDIENT_BY_KEY, MAX_LAYERS } from './recipes.js';

/** How long a shift lasts, in seconds. */
export const SHIFT_SECONDS = 120;
/** How long a patty or an egg takes to cook, in seconds. */
export const COOK_TIME = 2.2;
/** How long it may sit on the heat before it burns, in seconds. */
export const BURN_TIME = 5.0;
/** What a wrong ingredient costs. */
export const WRONG_COST = 15;
/** What an order that walks out costs. */
export const LOST_COST = 25;

let serial = 0;

/** A fresh shift, at the title screen. */
export function createGame(seed = 1) {
  return {
    seed,
    rng: mulberry32(seed),
    screen: 'title',
    time: SHIFT_SECONDS,
    score: 0,
    served: 0,
    perfect: 0,
    wrong: 0,
    lost: 0,
    streak: 0,
    bestStreak: 0,
    bestDish: '',
    orders: [],
    plate: [],
    pass: null,
    burners: { grill: null, pan: null },
    active: 0,
    toast: null,
    toastT: 0,
    shake: 0,
    spark: 0,
    spawnIn: 0.8,
  };
}

/** How many of each layer a stack holds. */
export function countLayers(layers) {
  const out = {};
  for (const key of layers) out[key] = (out[key] ?? 0) + 1;
  return out;
}

/** Whether two stacks hold the same layers, whatever their order. */
export function sameLayers(a, b) {
  const ca = countLayers(a);
  const cb = countLayers(b);
  for (const key of new Set([...Object.keys(ca), ...Object.keys(cb)])) {
    if ((ca[key] ?? 0) !== (cb[key] ?? 0)) return false;
  }
  return true;
}

/** The order the cook is building, the selected ticket, or the first one still open. */
export function currentOrder(g) {
  const chosen = g.orders[g.active];
  if (chosen && chosen.state === 'open') return chosen;
  return g.orders.find((o) => o.state === 'open') ?? null;
}

/** A short note on the middle of the screen. */
function toast(g, text, tone = 'plain') {
  g.toast = { text, tone };
  g.toastT = 1.8;
}

/** Puts a fresh shift on the board. */
export function startShift(g) {
  serial = 0;
  g.rng = mulberry32(g.seed);
  g.screen = 'play';
  g.time = SHIFT_SECONDS;
  g.score = 0;
  g.served = 0;
  g.perfect = 0;
  g.wrong = 0;
  g.lost = 0;
  g.streak = 0;
  g.bestStreak = 0;
  g.bestDish = '';
  g.orders = [];
  g.plate = [];
  g.pass = null;
  g.burners = { grill: null, pan: null };
  g.active = 0;
  g.toast = null;
  g.toastT = 0;
  g.shake = 0;
  g.spark = 0;
  g.spawnIn = 0.6;
  spawnOrder(g);
  spawnOrder(g);
}

/** A new order on the board, from a dish the board does not hold yet. */
export function spawnOrder(g) {
  const taken = new Set(g.orders.map((o) => o.dishIndex));
  let pool = DISHES.map((_, i) => i).filter((i) => !taken.has(i));
  if (pool.length === 0) pool = DISHES.map((_, i) => i);
  const dishIndex = pool[randInt(g.rng, pool.length)];
  const dish = DISHES[dishIndex];
  const patience = 18 + dish.layers.length * 3 + randInt(g.rng, 6);
  serial += 1;
  g.orders.push({
    id: serial,
    dishIndex,
    name: dish.name,
    layers: dish.layers.slice(),
    reward: dish.reward,
    patience,
    remaining: patience,
    state: 'open',
  });
  if (g.orders.length > 3) g.orders.shift();
  if (!g.orders[g.active]) g.active = 0;
}

/** The cook points at a ticket. */
export function selectOrder(g, index) {
  if (index < 0 || index >= g.orders.length) return;
  g.active = index;
}

/** The cook puts an ingredient on the prep plate, or on the heat when it needs cooking. */
export function addIngredient(g, key) {
  if (g.screen !== 'play') return;
  const order = currentOrder(g);
  if (!order) {
    toast(g, 'no order on the board');
    return;
  }
  if (g.plate.length >= MAX_LAYERS) {
    toast(g, 'the plate is full', 'bad');
    g.shake = 0.5;
    return;
  }
  const wanted = countLayers(order.layers);
  const have = countLayers(g.plate);
  if (!wanted[key] || (have[key] ?? 0) >= wanted[key]) {
    mistake(g, `${INGREDIENT_BY_KEY[key].name} is not on ${order.name}`);
    return;
  }
  const ingredient = INGREDIENT_BY_KEY[key];
  if (ingredient.heat) {
    const burner = g.burners[ingredient.heat];
    if (burner) {
      toast(g, `${ingredient.name} is already on the ${ingredient.heat}`, 'bad');
      g.shake = 0.4;
      return;
    }
    g.burners[ingredient.heat] = { key, t: 0, state: 'raw' };
    toast(g, `${ingredient.name} on the ${ingredient.heat}`);
    return;
  }
  g.plate.push(key);
  afterStack(g, order);
}

/** The cook takes something off the heat, or it goes over. */
export function takeOffHeat(g, burnerName) {
  if (g.screen !== 'play') return;
  const burner = g.burners[burnerName];
  if (!burner) {
    toast(g, 'nothing on the ' + burnerName);
    return;
  }
  const ingredient = INGREDIENT_BY_KEY[burner.key];
  if (burner.state === 'burnt') {
    g.burners[burnerName] = null;
    g.score -= WRONG_COST + 5;
    g.wrong += 1;
    g.streak = 0;
    g.shake = 0.6;
    toast(g, `${ingredient.name} burned!`, 'bad');
    return;
  }
  if (burner.state === 'raw') {
    g.burners[burnerName] = null;
    g.score -= WRONG_COST;
    g.wrong += 1;
    g.streak = 0;
    g.shake = 0.6;
    toast(g, `${ingredient.name} was raw`, 'bad');
    return;
  }
  const order = currentOrder(g);
  if (!order) {
    toast(g, 'no order on the board');
    return;
  }
  const wanted = countLayers(order.layers);
  const have = countLayers(g.plate);
  if (!wanted[burner.key] || (have[burner.key] ?? 0) >= wanted[burner.key]) {
    mistake(g, `${ingredient.name} is not on ${order.name}`);
    return;
  }
  g.burners[burnerName] = null;
  g.plate.push(burner.key);
  afterStack(g, order);
}

/** A wrong ingredient: the points go, the streak goes, the plate shakes. */
function mistake(g, text) {
  g.score -= WRONG_COST;
  g.wrong += 1;
  g.streak = 0;
  g.shake = 0.6;
  toast(g, text, 'bad');
}

/** The stack grew: is the dish finished? */
function afterStack(g, order) {
  if (!sameLayers(g.plate, order.layers)) return;
  const perfect = g.plate.join(',') === order.layers.join(',');
  g.pass = {
    orderId: order.id,
    name: order.name,
    layers: order.layers.slice(),
    perfect,
    reward: order.reward,
    patience: order.patience,
    remaining: order.remaining,
  };
  g.plate = [];
  order.state = 'plated';
  g.spark = 1;
  toast(g, perfect ? 'PERFECT STACK - plate up!' : 'plate up!', 'good');
  const next = g.orders.findIndex((o) => o.state === 'open');
  g.active = next === -1 ? 0 : next;
}

/** The cook hands the finished dish over. */
export function serve(g) {
  if (g.screen !== 'play') return;
  if (!g.pass) {
    toast(g, 'nothing on the pass');
    return;
  }
  const p = g.pass;
  const speed = Math.floor(p.reward * 0.5 * Math.max(0, p.remaining / p.patience));
  const mult = 1 + Math.min(g.streak, 4) * 0.1;
  const gain = Math.round((p.reward + speed) * (p.perfect ? 1.5 : 1) * mult);
  g.score += gain;
  g.served += 1;
  if (p.perfect) g.perfect += 1;
  g.streak += 1;
  g.bestStreak = Math.max(g.bestStreak, g.streak);
  if (p.reward > (g.bestDish ? DISHES.find((d) => d.name === g.bestDish).reward : 0)) g.bestDish = p.name;
  g.orders = g.orders.filter((o) => o.id !== p.orderId);
  g.pass = null;
  g.spark = 1;
  const next = g.orders.findIndex((o) => o.state === 'open');
  g.active = next === -1 ? 0 : next;
  toast(g, `served! +${gain}`, 'good');
}

/** The shift runs on. */
export function update(g, dt) {
  if (g.screen !== 'play') return;
  g.time = Math.max(0, g.time - dt);
  if (g.toastT > 0) g.toastT -= dt;
  if (g.shake > 0) g.shake = Math.max(0, g.shake - dt);
  if (g.spark > 0) g.spark = Math.max(0, g.spark - dt * 1.6);

  for (const burner of Object.values(g.burners)) {
    if (!burner) continue;
    burner.t += dt;
    burner.state = burner.t >= BURN_TIME ? 'burnt' : burner.t >= COOK_TIME ? 'cooked' : 'raw';
  }

  for (const order of g.orders) {
    if (order.state !== 'open') continue;
    order.remaining -= dt;
    if (order.remaining <= 0) {
      order.state = 'lost';
      g.score -= LOST_COST;
      g.lost += 1;
      g.streak = 0;
      toast(g, `${order.name} walked out`, 'bad');
    }
  }
  if (g.orders.some((o) => o.state === 'lost')) {
    g.orders = g.orders.filter((o) => o.state !== 'lost');
    const next = g.orders.findIndex((o) => o.state === 'open');
    g.active = next === -1 ? 0 : next;
  }

  g.spawnIn -= dt;
  if (g.spawnIn <= 0) {
    g.spawnIn = 3.4;
    if (g.orders.length < 3) spawnOrder(g);
  }

  if (g.time <= 0) {
    g.screen = 'results';
    g.pass = null;
  }
}

/** The screens the title and the results show. */
export function accuracy(g) {
  const attempts = g.served + g.lost + g.wrong;
  if (attempts === 0) return 0;
  return Math.round((g.served / attempts) * 100);
}

/**
 * A canned shift for the maker's screenshots: the same kitchen, the same orders and the same half-built
 * dish every time, so a screenshot is a real render of the game and not a drawing of one.
 */
export function setupShot(g, shot) {
  g.screen = 'play';
  if (shot === 4) {
    // The end of a shift, for the maker's last screenshot.
    g.screen = 'results';
    g.time = 0;
    g.score = 1680;
    g.served = 9;
    g.perfect = 5;
    g.wrong = 2;
    g.lost = 1;
    g.streak = 0;
    g.bestStreak = 7;
    g.bestDish = 'Night Melt';
    g.orders = [];
    g.plate = [];
    g.pass = null;
    g.burners = { grill: null, pan: null };
    return;
  }
  g.time = shot === 1 ? 47 : shot === 2 ? 33 : 18;
  g.score = shot === 1 ? 640 : shot === 2 ? 915 : 1240;
  g.served = shot === 1 ? 4 : shot === 2 ? 6 : 8;
  g.perfect = shot === 1 ? 2 : 3;
  g.streak = shot === 1 ? 3 : 5;
  g.bestStreak = 5;
  g.orders = [];
  const pick = (index, remaining, reward) => ({
    id: index + 1,
    dishIndex: index,
    name: DISHES[index].name,
    layers: DISHES[index].layers.slice(),
    reward: DISHES[index].reward,
    patience: 46,
    remaining,
    state: 'open',
  });
  if (shot === 1) {
    g.orders = [pick(0, 31), pick(2, 22), pick(1, 38)];
    g.plate = ['bun', 'patty'];
    g.pass = {
      orderId: 99,
      name: 'Salt Flat',
      layers: DISHES[1].layers.slice(),
      perfect: true,
      reward: 120,
      patience: 46,
      remaining: 34,
    };
    g.burners.grill = { key: 'patty', t: 1.4, state: 'raw' };
  } else if (shot === 2) {
    g.orders = [pick(4, 26), pick(3, 14), pick(6, 33)];
    g.plate = ['bun', 'onion', 'greens'];
    g.burners.pan = { key: 'egg', t: 1.8, state: 'raw' };
  } else {
    g.orders = [pick(5, 9), pick(6, 21)];
    g.plate = ['flat', 'sauce', 'cheese'];
    g.pass = {
      orderId: 98,
      name: 'Dawn Wrap',
      layers: DISHES[4].layers.slice(),
      perfect: false,
      reward: 150,
      patience: 46,
      remaining: 12,
    };
    g.spark = 0.8;
  }
  g.active = 0;
}
