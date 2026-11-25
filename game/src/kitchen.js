// The kitchen itself: the tiled back wall, the counter, the larder bins, the two burners, the prep plate
// and the pass where a finished dish waits. Everything is drawn in code with flat shapes and warm light.

import { BIN, COUNTER_Y, GRILL, PAN, PASS, PREP } from './layout.js';
import { BIN_ORDER, INGREDIENT_BY_KEY } from './recipes.js';
import { drawLayer, drawPile, drawPlate, drawSparkle, drawStack, drawSteam } from './food.js';

/** The wall, the tiles and the light over the kitchen. */
export function drawRoom(ctx, g, t) {
  const wall = ctx.createLinearGradient(0, 92, 0, COUNTER_Y);
  wall.addColorStop(0, '#2b3a3c');
  wall.addColorStop(1, '#1d282b');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 92, 1280, COUNTER_Y - 92);

  // Tiles: a grid of soft grout lines over the wall.
  ctx.strokeStyle = 'rgba(255, 236, 205, 0.07)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 1280; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 96);
    ctx.lineTo(x, COUNTER_Y);
    ctx.stroke();
  }
  for (let y = 96; y <= COUNTER_Y; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }

  // A shelf of jars on the left wall.
  ctx.fillStyle = '#6b4a32';
  ctx.fillRect(36, 326, 218, 12);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(36, 338, 218, 6);
  const jars = ['#c96a3a', '#d9b25c', '#8fae5a'];
  jars.forEach((colour, i) => {
    const x = 62 + i * 68;
    ctx.fillStyle = colour;
    ctx.fillRect(x, 276, 44, 50);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.fillRect(x + 5, 281, 8, 40);
    ctx.fillStyle = '#8a6a3a';
    ctx.fillRect(x - 3, 268, 50, 10);
  });

  // A window with the night behind it, on the right wall.
  ctx.fillStyle = '#152228';
  ctx.fillRect(1078, 316, 172, 150);
  ctx.fillStyle = '#1d3440';
  ctx.fillRect(1088, 326, 152, 130);
  ctx.fillStyle = 'rgba(240, 238, 210, 0.85)';
  ctx.beginPath();
  ctx.arc(1196, 366, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(240, 238, 210, 0.28)';
  ctx.beginPath();
  ctx.arc(1188, 360, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6b4a32';
  ctx.lineWidth = 8;
  ctx.strokeRect(1078, 316, 172, 150);
  ctx.beginPath();
  ctx.moveTo(1164, 316);
  ctx.lineTo(1164, 466);
  ctx.moveTo(1078, 391);
  ctx.lineTo(1250, 391);
  ctx.stroke();

  // A hanging lamp over the pass.
  ctx.strokeStyle = '#1d1512';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(PASS.x, 300);
  ctx.lineTo(PASS.x, 320);
  ctx.stroke();
  ctx.fillStyle = '#3b2f28';
  ctx.beginPath();
  ctx.moveTo(PASS.x - 46, 348);
  ctx.lineTo(PASS.x - 20, 318);
  ctx.lineTo(PASS.x + 20, 318);
  ctx.lineTo(PASS.x + 46, 348);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd08a';
  ctx.beginPath();
  ctx.ellipse(PASS.x, 348, 44, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  const glow = ctx.createRadialGradient(PASS.x, 350, 8, PASS.x, 350, 160);
  glow.addColorStop(0, 'rgba(255, 214, 140, 0.26)');
  glow.addColorStop(1, 'rgba(255, 214, 140, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(PASS.x - 160, 300, 320, 240);

  // The counter: a wooden top and a darker front.
  const wood = ctx.createLinearGradient(0, COUNTER_Y, 0, 800);
  wood.addColorStop(0, '#7a5334');
  wood.addColorStop(1, '#4c3220');
  ctx.fillStyle = wood;
  ctx.fillRect(0, COUNTER_Y, 1280, 800 - COUNTER_Y);
  ctx.fillStyle = '#93683f';
  ctx.fillRect(0, COUNTER_Y, 1280, 12);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(0, COUNTER_Y + 12, 1280, 8);
  ctx.strokeStyle = 'rgba(30, 18, 10, 0.25)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 1280; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, COUNTER_Y + 20);
    ctx.lineTo(x + 40, 800);
    ctx.stroke();
  }
}

/** The larder: a row of bins, one for each ingredient, with the key that picks it. */
export function drawLarder(ctx, g, t) {
  BIN_ORDER.forEach((key, i) => {
    const b = { x: BIN.x0 + i * (BIN.w + BIN.gap), y: BIN.y, w: BIN.w, h: BIN.h };
    const ingredient = INGREDIENT_BY_KEY[key];
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    roundRect(ctx, b.x + 3, b.y + 5, b.w, b.h, 10);
    ctx.fill();
    ctx.fillStyle = '#9aa1a6';
    roundRect(ctx, b.x, b.y, b.w, b.h, 10);
    ctx.fill();
    ctx.fillStyle = '#6d7479';
    roundRect(ctx, b.x + 6, b.y + 6, b.w - 12, b.h - 12, 7);
    ctx.fill();
    ctx.fillStyle = '#596065';
    ctx.fillRect(b.x + 10, b.y + 10, b.w - 20, 8);

    // The heap of the ingredient in its bin.
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x + 6, b.y + 18, b.w - 12, b.h * 0.52);
    ctx.clip();
    drawPile(ctx, key, b.x + b.w / 2, b.y + b.h * 0.38, b.w * 0.76);
    ctx.restore();

    // The name and the key.
    ctx.fillStyle = '#efe3cd';
    ctx.font = '600 13px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ingredient.name, b.x + b.w / 2, b.y + b.h - 32);
    ctx.fillStyle = '#f0c060';
    roundRect(ctx, b.x + b.w / 2 - 15, b.y + b.h - 25, 30, 19, 6);
    ctx.fill();
    ctx.fillStyle = '#2b1d12';
    ctx.font = '700 12px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText(String((i + 1) % 10), b.x + b.w / 2, b.y + b.h - 11);
    ctx.textAlign = 'left';
  });
}

/** The two burners: the grill and the little pan. */
export function drawBurners(ctx, g, t) {
  burner(ctx, GRILL, g.burners.grill, 'grill', t);
  burner(ctx, PAN, g.burners.pan, 'pan', t);
}

/** One burner: a box of hot iron with whatever is on it. */
function burner(ctx, rect, item, name, t) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  roundRect(ctx, rect.x + 3, rect.y + 6, rect.w, rect.h, 10);
  ctx.fill();
  ctx.fillStyle = '#3a3f44';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  ctx.fillStyle = '#20242a';
  roundRect(ctx, rect.x + 7, rect.y + 7, rect.w - 14, rect.h - 14, 6);
  ctx.fill();

  if (name === 'grill') {
    ctx.strokeStyle = '#5d646b';
    ctx.lineWidth = 5;
    for (let i = 0; i < 5; i++) {
      const x = rect.x + 18 + i * ((rect.w - 36) / 4);
      ctx.beginPath();
      ctx.moveTo(x, rect.y + 14);
      ctx.lineTo(x, rect.y + rect.h - 14);
      ctx.stroke();
    }
  }

  if (!item) {
    ctx.fillStyle = 'rgba(230, 220, 205, 0.35)';
    ctx.font = '600 13px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(name === 'grill' ? 'GRILL' : 'PAN', rect.x + rect.w / 2, rect.y + rect.h / 2 + 5);
    ctx.textAlign = 'left';
    return;
  }

  // The heat under it.
  const hot = item.state === 'cooked' ? 1 : item.state === 'burnt' ? 0.4 : 0.7;
  const glow = ctx.createRadialGradient(rect.x + rect.w / 2, rect.y + rect.h / 2, 4, rect.x + rect.w / 2, rect.y + rect.h / 2, rect.w * 0.8);
  glow.addColorStop(0, `rgba(255, 130, 40, ${0.5 * hot})`);
  glow.addColorStop(1, 'rgba(255, 130, 40, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(rect.x - 30, rect.y - 30, rect.w + 60, rect.h + 60);

  const ingredient = INGREDIENT_BY_KEY[item.key];
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  if (name === 'pan') {
    ctx.fillStyle = '#2f3439';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 6, rect.w * 0.38, rect.h * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2f3439';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cx + rect.w * 0.3, cy + 4);
    ctx.lineTo(cx + rect.w * 0.62, cy - 6);
    ctx.stroke();
  }
  const w = name === 'pan' ? rect.w * 0.55 : rect.w * 0.68;
  drawLayer(ctx, item.key, cx, cy, w);
  if (item.state === 'burnt') {
    ctx.fillStyle = 'rgba(24, 14, 8, 0.68)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.45, w * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = item.state === 'burnt' ? '#ff8a6a' : item.state === 'cooked' ? '#9ce07a' : '#f0c060';
  ctx.font = '700 12px "Trebuchet MS", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(item.state === 'burnt' ? 'BURNT' : item.state === 'cooked' ? 'READY' : 'COOKING', cx, rect.y + rect.h + 16);
  ctx.textAlign = 'left';
  if (item.state === 'cooked' && Math.sin(t * 8) > 0) {
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '700 15px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText('CLICK TO TAKE', cx, rect.y - 10);
  }
  if (ingredient.heat === 'pan') {
    // nothing extra
  }
}

/** The plate the cook builds on. */
export function drawPrep(ctx, g, t) {
  const shake = g.shake > 0 ? Math.sin(g.shake * 40) * g.shake * 8 : 0;
  const cx = PREP.x + shake;
  drawPlate(ctx, cx, PREP.y, PREP.r);
  if (g.plate.length > 0) {
    drawStack(ctx, g.plate, cx, PREP.y, PREP.r * 0.82);
  }
  ctx.fillStyle = 'rgba(244, 231, 210, 0.72)';
  ctx.font = '600 13px "Trebuchet MS", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PREP PLATE', cx, PREP.y + PREP.r * 0.62 + 22);
  ctx.textAlign = 'left';
}

/** The pass: where a finished dish waits to be handed over. */
export function drawPass(ctx, g, t) {
  drawPlate(ctx, PASS.x, PASS.y, PASS.r * 0.86);
  if (g.pass) {
    drawStack(ctx, g.pass.layers, PASS.x, PASS.y, PASS.r * 0.7);
    drawSteam(ctx, PASS.x, PASS.y - PASS.r * 0.9, t);
    if (g.pass.perfect) {
      ctx.fillStyle = '#ffd772';
      ctx.font = '700 15px "Trebuchet MS", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PERFECT STACK', PASS.x, PASS.y - PASS.r * 1.16);
      ctx.textAlign = 'left';
    }
    const pulse = 0.5 + 0.5 * Math.sin(t * 5);
    ctx.strokeStyle = `rgba(255, 214, 120, ${0.35 + 0.5 * pulse})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(PASS.x, PASS.y, PASS.r * 0.95, PASS.r * 0.6, 0, 0, Math.PI * 2);
    ctx.stroke();
    // A note that the dish is ready to go out.
    ctx.fillStyle = 'rgba(24, 16, 11, 0.88)';
    roundRect(ctx, PASS.x - 96, PASS.y + 86, 192, 30, 15);
    ctx.fill();
    ctx.strokeStyle = '#ffd772';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffd772';
    ctx.font = '700 16px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SERVE  (click it)', PASS.x, PASS.y + 107);
    ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = 'rgba(244, 231, 210, 0.45)';
    ctx.font = '600 13px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE PASS', PASS.x, PASS.y + 6);
    ctx.textAlign = 'left';
  }
  if (g.spark > 0) {
    drawSparkle(ctx, PASS.x, PASS.y - 40, t);
  }
}

/** A rounded rectangle path. */
export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
