// The things the cook reads: the shift bar with the clock and the score, the order board with its tickets,
// the note that pops up when something goes wrong, and the two screens that bookend a shift.

import { BOARD, CLOCK, ticketRect } from './layout.js';
import { drawLayer } from './food.js';
import { roundRect } from './kitchen.js';
import { accuracy, currentOrder } from './state.js';

/** The bar along the top: the score, the shift clock and the tally. */
export function drawTopBar(ctx, g, t) {
  ctx.fillStyle = '#33241b';
  ctx.fillRect(0, 0, 1280, 92);
  ctx.fillStyle = '#4a3527';
  ctx.fillRect(0, 0, 1280, 8);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.fillRect(0, 84, 1280, 8);

  // The score, on the left.
  ctx.fillStyle = '#9c8062';
  ctx.font = '600 13px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText('TIPS', 32, 32);
  ctx.fillStyle = '#ffd772';
  ctx.font = '700 40px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText(String(g.score), 30, 74);

  // The shift clock, in the middle.
  const left = Math.max(0, g.time);
  const mm = Math.floor(left / 60);
  const ss = Math.floor(left % 60);
  const urgent = left < 20;
  ctx.fillStyle = '#1d1512';
  roundRect(ctx, CLOCK.x, CLOCK.y, CLOCK.w, CLOCK.h, 12);
  ctx.fill();
  ctx.strokeStyle = urgent && Math.sin(t * 8) > 0 ? '#ff7a5a' : '#5c4433';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = urgent ? '#ff8f6a' : '#f4e7d2';
  ctx.font = '700 38px "Trebuchet MS", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${mm}:${String(ss).padStart(2, '0')}`, CLOCK.x + CLOCK.w / 2, CLOCK.y + 50);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9c8062';
  ctx.font = '600 12px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText('SHIFT', CLOCK.x + 12, CLOCK.y + 20);
  // The bar of the shift that is left.
  const ratio = Math.max(0, Math.min(1, left / 120));
  ctx.fillStyle = '#3a2a20';
  roundRect(ctx, CLOCK.x + 12, CLOCK.y + 60, CLOCK.w - 24, 7, 4);
  ctx.fill();
  ctx.fillStyle = urgent ? '#ff7a5a' : '#8fc06a';
  roundRect(ctx, CLOCK.x + 12, CLOCK.y + 60, (CLOCK.w - 24) * ratio, 7, 4);
  ctx.fill();

  // The tally, on the right.
  ctx.fillStyle = '#9c8062';
  ctx.font = '600 13px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText('SERVED', 1046, 30);
  ctx.fillText('STREAK', 1046, 62);
  ctx.fillStyle = '#f4e7d2';
  ctx.font = '700 22px "Trebuchet MS", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(String(g.served), 1252, 32);
  ctx.fillStyle = g.streak > 1 ? '#ffd772' : '#f4e7d2';
  ctx.fillText(`x${g.streak}`, 1252, 64);
  ctx.textAlign = 'left';
}

/** The order board: a rail of tickets on the back wall. */
export function drawBoard(ctx, g, t) {
  // The rail the tickets hang from.
  ctx.fillStyle = '#5a412c';
  ctx.fillRect(BOARD.x - 8, BOARD.y - 14, BOARD.w + 16, 12);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(BOARD.x - 8, BOARD.y - 2, BOARD.w + 16, 6);

  const active = currentOrder(g);
  for (let i = 0; i < BOARD.tickets; i++) {
    const rect = ticketRect(i);
    const order = g.orders[i];
    if (!order) {
      ctx.fillStyle = 'rgba(20, 14, 10, 0.35)';
      roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
      ctx.fill();
      ctx.fillStyle = 'rgba(244, 231, 210, 0.3)';
      ctx.font = '600 15px "Trebuchet MS", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('waiting for a customer', rect.x + rect.w / 2, rect.y + rect.h / 2);
      ctx.textAlign = 'left';
      continue;
    }
    ticket(ctx, rect, order, active && order.id === active.id, t);
  }
}

/** One ticket: the dish, its layers and how long the customer will wait. */
function ticket(ctx, rect, order, isActive, t) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  roundRect(ctx, rect.x + 4, rect.y + 6, rect.w, rect.h, 10);
  ctx.fill();

  const paper = order.state === 'plated' ? '#dfe9d2' : '#f3e6cd';
  ctx.fillStyle = paper;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  ctx.strokeStyle = isActive ? '#ffd772' : 'rgba(90, 65, 44, 0.35)';
  ctx.lineWidth = isActive ? 4 : 1.5;
  ctx.stroke();

  // The pin it hangs from.
  ctx.fillStyle = '#c0463a';
  ctx.beginPath();
  ctx.arc(rect.x + rect.w / 2, rect.y + 10, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#33241b';
  ctx.font = '700 23px "Trebuchet MS", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(order.name, rect.x + 16, rect.y + 46);
  ctx.fillStyle = '#a3702a';
  ctx.font = '700 19px "Trebuchet MS", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`◆ ${order.reward}`, rect.x + rect.w - 16, rect.y + 46);
  ctx.textAlign = 'left';

  // The layers of the dish, bottom first, with their number.
  const step = Math.min(66, (rect.w - 60) / order.layers.length);
  const startX = rect.x + rect.w / 2 - ((order.layers.length - 1) * step) / 2;
  order.layers.forEach((key, i) => {
    const x = startX + i * step;
    drawLayer(ctx, key, x, rect.y + 96, step * 0.82);
    ctx.fillStyle = '#8a6a48';
    ctx.font = '600 11px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), x, rect.y + 128);
    ctx.textAlign = 'left';
  });

  // The patience of the customer.
  const ratio = Math.max(0, Math.min(1, order.remaining / order.patience));
  const bx = rect.x + 16;
  const bw = rect.w - 32;
  ctx.fillStyle = 'rgba(90, 65, 44, 0.25)';
  roundRect(ctx, bx, rect.y + rect.h - 34, bw, 14, 7);
  ctx.fill();
  const colour = ratio > 0.5 ? '#7fae55' : ratio > 0.22 ? '#e0a53c' : '#d05a45';
  ctx.fillStyle = order.state === 'plated' ? '#6f9a5a' : colour;
  roundRect(ctx, bx, rect.y + rect.h - 34, Math.max(6, bw * ratio), 14, 7);
  ctx.fill();
  // The seconds the customer will wait, at the left end of the line above the bar.
  ctx.fillStyle = '#5c4433';
  ctx.font = '600 11px "Trebuchet MS", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${Math.ceil(Math.max(0, order.remaining))}s`, rect.x + 16, rect.y + rect.h - 44);

  if (order.state === 'plated') {
    ctx.save();
    ctx.translate(rect.x + rect.w - 92, rect.y + rect.h / 2);
    ctx.rotate(-0.22);
    ctx.strokeStyle = 'rgba(70, 120, 60, 0.85)';
    ctx.lineWidth = 3;
    ctx.font = '700 20px "Trebuchet MS", system-ui, sans-serif';
    ctx.strokeText('PLATED', 0, 0);
    ctx.fillStyle = 'rgba(70, 120, 60, 0.85)';
    ctx.fillText('PLATED', 0, 0);
    ctx.restore();
  } else if (isActive) {
    ctx.fillStyle = '#c0562f';
    ctx.font = '700 13px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('BUILDING', rect.x + rect.w - 16, rect.y + rect.h - 44);
    ctx.textAlign = 'left';
  }
}

/** The note that pops up in the middle of the kitchen. */
export function drawToast(ctx, g) {
  if (!g.toast || g.toastT <= 0) return;
  const fade = Math.min(1, g.toastT * 2);
  ctx.save();
  ctx.globalAlpha = fade;
  const text = g.toast.text;
  ctx.font = '700 22px "Trebuchet MS", system-ui, sans-serif';
  const w = Math.min(560, ctx.measureText(text).width + 44);
  const x = 640 - w / 2;
  const y = 486;
  ctx.fillStyle = 'rgba(24, 16, 11, 0.9)';
  roundRect(ctx, x, y, w, 42, 21);
  ctx.fill();
  ctx.strokeStyle = g.toast.tone === 'bad' ? '#e0654a' : g.toast.tone === 'good' ? '#8fc06a' : '#c8a86a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = g.toast.tone === 'bad' ? '#ffb3a0' : g.toast.tone === 'good' ? '#cdeba4' : '#f4e7d2';
  ctx.textAlign = 'center';
  ctx.fillText(text, 640, y + 28);
  ctx.textAlign = 'left';
  ctx.restore();
}

/** The title screen. */
export function drawTitle(ctx, g, t) {
  ctx.fillStyle = 'rgba(12, 8, 6, 0.68)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd772';
  ctx.font = '700 76px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText('TIDEKEEP KITCHEN', 640, 250);
  ctx.fillStyle = '#f4e7d2';
  ctx.font = '600 24px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText('a night shift on the sea stack', 640, 292);
  ctx.fillStyle = '#c8b795';
  ctx.font = '400 19px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText('Stack the ticket, plate it up, serve it hot.', 640, 384);
  ctx.fillText('Click a larder bin or press 1-0 to add an ingredient.', 640, 418);
  ctx.fillText('The grill and the pan take time - start them early.', 640, 452);
  ctx.fillText('Click a ticket to choose which dish you build.', 640, 486);
  ctx.fillStyle = '#ffd772';
  ctx.font = '700 28px "Trebuchet MS", system-ui, sans-serif';
  const pulse = 0.6 + 0.4 * Math.sin(t * 3);
  ctx.globalAlpha = pulse;
  ctx.fillText('CLICK OR PRESS SPACE TO OPEN THE KITCHEN', 640, 574);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#9c8062';
  ctx.font = '400 16px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText('a hundred and twenty seconds of service', 640, 620);
  ctx.textAlign = 'left';
}

/** The end of the shift: what the night came to. */
export function drawResults(ctx, g, t) {
  ctx.fillStyle = 'rgba(12, 8, 6, 0.74)';
  ctx.fillRect(0, 0, 1280, 800);
  const w = 640;
  const h = 440;
  const x = 640 - w / 2;
  const y = 400 - h / 2;
  ctx.fillStyle = '#f3e6cd';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#c8a86a';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#33241b';
  ctx.font = '700 38px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText('SERVICE OVER', 640, y + 62);
  ctx.fillStyle = '#a3702a';
  ctx.font = '700 64px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText(`${g.score} tips`, 640, y + 134);

  const rows = [
    ['Dishes served', String(g.served)],
    ['Perfect stacks', String(g.perfect)],
    ['Best streak', `x${g.bestStreak}`],
    ['Orders lost', String(g.lost)],
    ['Wrong turns', String(g.wrong)],
    ['Accuracy', `${accuracy(g)}%`],
  ];
  ctx.font = '600 20px "Trebuchet MS", system-ui, sans-serif';
  rows.forEach((row, i) => {
    const ry = y + 186 + i * 32;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#6b533a';
    ctx.fillText(row[0], x + 70, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#33241b';
    ctx.fillText(row[1], x + w - 70, ry);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9c8062';
  ctx.font = '400 16px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText(`dish of the night: ${g.bestDish || 'none'}`, 640, y + h - 62);
  ctx.fillStyle = '#c0562f';
  ctx.font = '700 24px "Trebuchet MS", system-ui, sans-serif';
  ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 3);
  ctx.fillText('CLICK OR PRESS R TO WORK ANOTHER SHIFT', 640, y + h - 26);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}
