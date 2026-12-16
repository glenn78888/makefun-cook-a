// Where everything sits on the counter, in one place, so the drawing code and the mouse code agree.
//
// The stage is 1280 by 800: the order board hangs along the top, the prep plate and the pass sit in the
// middle of the kitchen, the burners stand between them and the larder bins line the bottom counter.

export const WIDTH = 1280;
export const HEIGHT = 800;

/** The order board: three tickets on a rail. */
export const BOARD = { x: 24, y: 104, w: 1232, h: 196, tickets: 3 };
export const TICKET_GAP = 20;

/** The ticket at a slot of the board. */
export function ticketRect(slot) {
  const w = (BOARD.w - TICKET_GAP * (BOARD.tickets - 1)) / BOARD.tickets;
  return { x: BOARD.x + slot * (w + TICKET_GAP), y: BOARD.y, w, h: BOARD.h };
}

/** The plate the cook builds on, in the middle of the kitchen. */
export const PREP = { x: 300, y: 430, r: 122 };

/** The pass: where a finished dish waits for the customer. */
export const PASS = { x: 950, y: 430, r: 122 };

/** The burners: the grill on the left, the little pan on the right. */
export const GRILL = { x: 545, y: 372, w: 150, h: 116 };
export const PAN = { x: 715, y: 372, w: 120, h: 116 };

/** The larder bins along the bottom counter. */
export const COUNTER_Y = 556;
export const BIN = { w: 116, h: 196, gap: 6, x0: 30, y: 580 };

/** The bin of an ingredient, by its index in the larder. */
export function binRect(index) {
  return { x: BIN.x0 + index * (BIN.w + BIN.gap), y: BIN.y, w: BIN.w, h: BIN.h };
}

/** The big shift clock in the top bar. */
export const CLOCK = { x: 520, y: 12, w: 240, h: 74 };
