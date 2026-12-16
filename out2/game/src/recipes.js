// The Tidekeep kitchen's larder and its cookbook.
//
// The larder: every ingredient on the counter, with the key that picks it and the heat it needs (some are
// raw until they have cooked). The cookbook: the dishes the night-shift regulars order, each a stack of
// layers from the bottom up. The order of the layers matters only for the perfect plate bonus, but it is
// printed on the ticket, so a player who reads it can stack a dish in one clean run.

export const INGREDIENTS = [
  { key: 'bun', name: 'Sea Bun', heat: null, hint: 'a soft roll baked in salt steam' },
  { key: 'flat', name: 'Salt Flatbread', heat: null, hint: 'pressed flat, blistered' },
  { key: 'patty', name: 'Smoked Patty', heat: 'grill', hint: 'needs the hot grill' },
  { key: 'cheese', name: 'Grey Cheese', heat: null, hint: 'sharp and pale' },
  { key: 'greens', name: 'Coast Greens', heat: null, hint: 'crisp leaves from the rock pools' },
  { key: 'tomato', name: 'Sun Tomato', heat: null, hint: 'warm, heavy, red' },
  { key: 'onion', name: 'Blue Onion', heat: null, hint: 'rings, sweet after a long cure' },
  { key: 'pickle', name: 'Brine Pickle', heat: null, hint: 'sour, cold, green' },
  { key: 'egg', name: 'Pan Egg', heat: 'pan', hint: 'needs the little pan' },
  { key: 'sauce', name: 'Ember Sauce', heat: null, hint: 'smoked pepper and brine' },
];

/** The larder by key. */
export const INGREDIENT_BY_KEY = Object.fromEntries(INGREDIENTS.map((i) => [i.key, i]));

/** The larder in order: the counter bins, and the number keys that pick them. */
export const BIN_ORDER = INGREDIENTS.map((i) => i.key);

/**
 * The cookbook. Every dish is a stack of layers, bottom first; `reward` is what the customer pays before
 * tips, `name` is the dish's own name in the Tidekeep kitchens.
 */
export const DISHES = [
  { name: 'Harbour Bun', layers: ['bun', 'patty', 'greens', 'sauce'], reward: 120 },
  { name: 'Salt Flat', layers: ['flat', 'tomato', 'cheese', 'greens'], reward: 120 },
  { name: 'Smoke Stack', layers: ['bun', 'patty', 'cheese', 'onion', 'pickle'], reward: 150 },
  { name: "Gull's Nest", layers: ['flat', 'egg', 'tomato', 'greens'], reward: 130 },
  { name: 'Dawn Wrap', layers: ['bun', 'onion', 'greens', 'cheese', 'sauce'], reward: 150 },
  { name: 'Ember Flat', layers: ['flat', 'sauce', 'cheese', 'onion', 'pickle'], reward: 150 },
  { name: 'Night Melt', layers: ['bun', 'cheese', 'onion', 'patty', 'sauce'], reward: 170 },
];

/** How many layers a plate holds at once. */
export const MAX_LAYERS = 5;
