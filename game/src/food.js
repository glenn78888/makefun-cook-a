// The food, drawn in code: every ingredient, the plate it sits on and the steam that rises off a finished
// dish. Flat shapes, warm colours, a little shading - no pictures, nothing loaded from anywhere.
//
// Each ingredient is drawn as a layer seen from the side: a wide, low shape that stacks well on a plate
// and reads well in a bin.

/** A soft shadow under something on the counter. */
function shadow(ctx, cx, cy, rx, ry, alpha = 0.22) {
  ctx.save();
  ctx.fillStyle = `rgba(24, 14, 8, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A sea bun: a soft dome with three scores across the top. */
function bun(ctx, cx, cy, w) {
  const h = w * 0.42;
  ctx.fillStyle = '#d9a45b';
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, cy);
  ctx.quadraticCurveTo(cx - w / 2, cy - h * 1.5, cx, cy - h * 1.5);
  ctx.quadraticCurveTo(cx + w / 2, cy - h * 1.5, cx + w / 2, cy);
  ctx.quadraticCurveTo(cx, cy + h * 0.35, cx - w / 2, cy);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b8813f';
  ctx.lineWidth = Math.max(1.5, w * 0.03);
  ctx.stroke();
  ctx.strokeStyle = '#f0cd93';
  ctx.lineWidth = Math.max(1.5, w * 0.035);
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * w * 0.2 - w * 0.06, cy - h * 1.05);
    ctx.lineTo(cx + i * w * 0.2 + w * 0.06, cy - h * 0.3);
    ctx.stroke();
  }
}

/** A salt flatbread: a pressed disc, blistered. */
function flat(ctx, cx, cy, w) {
  ctx.fillStyle = '#e2bb7d';
  ctx.beginPath();
  ctx.ellipse(cx, cy, w / 2, w * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c39a5d';
  ctx.lineWidth = Math.max(1.5, w * 0.03);
  ctx.stroke();
  ctx.fillStyle = '#c08d4c';
  const spots = [[-0.28, -0.05], [0.1, 0.04], [0.32, -0.04], [-0.05, -0.09], [0.2, 0.09]];
  for (const [dx, dy] of spots) {
    ctx.beginPath();
    ctx.ellipse(cx + dx * w, cy + dy * w, w * 0.045, w * 0.025, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A smoked patty: a rough brown cake with the grill's marks on it. */
function patty(ctx, cx, cy, w) {
  ctx.fillStyle = '#7d4526';
  ctx.beginPath();
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = (w / 2) * (0.86 + 0.12 * Math.sin(i * 2.1));
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r * 0.42;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a2f18';
  ctx.lineWidth = Math.max(1.5, w * 0.025);
  ctx.stroke();
  ctx.strokeStyle = '#3f1f0f';
  ctx.lineWidth = Math.max(1.5, w * 0.045);
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.3, cy + i * w * 0.08);
    ctx.lineTo(cx + w * 0.3, cy + i * w * 0.08);
    ctx.stroke();
  }
}

/** A slice of grey cheese: a soft square with corners that droop. */
function cheese(ctx, cx, cy, w) {
  const h = w * 0.34;
  ctx.fillStyle = '#f0b13c';
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, cy - h * 0.5);
  ctx.quadraticCurveTo(cx - w * 0.3, cy + h * 0.7, cx - w * 0.12, cy + h * 0.2);
  ctx.lineTo(cx + w * 0.14, cy + h * 0.2);
  ctx.quadraticCurveTo(cx + w * 0.32, cy + h * 0.8, cx + w / 2, cy - h * 0.4);
  ctx.lineTo(cx + w / 2, cy - h * 0.9);
  ctx.lineTo(cx - w / 2, cy - h * 0.9);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c98a22';
  ctx.lineWidth = Math.max(1.5, w * 0.028);
  ctx.stroke();
  ctx.fillStyle = '#f7cd72';
  ctx.beginPath();
  ctx.ellipse(cx - w * 0.14, cy - h * 0.35, w * 0.1, h * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Coast greens: three crinkled leaves. */
function greens(ctx, cx, cy, w) {
  const leaf = (dx, dy, s, tone) => {
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.moveTo(cx + dx - w * 0.22 * s, cy + dy);
    ctx.quadraticCurveTo(cx + dx - w * 0.16 * s, cy + dy - w * 0.3 * s, cx + dx, cy + dy - w * 0.2 * s);
    ctx.quadraticCurveTo(cx + dx + w * 0.16 * s, cy + dy - w * 0.3 * s, cx + dx + w * 0.22 * s, cy + dy);
    ctx.quadraticCurveTo(cx + dx, cy + dy + w * 0.16 * s, cx + dx - w * 0.22 * s, cy + dy);
    ctx.closePath();
    ctx.fill();
  };
  leaf(-w * 0.26, w * 0.04, 0.9, '#4f8f42');
  leaf(w * 0.26, w * 0.04, 0.9, '#5da04b');
  leaf(0, -w * 0.06, 1.05, '#6bb558');
  ctx.strokeStyle = '#3d7534';
  ctx.lineWidth = Math.max(1, w * 0.02);
  ctx.beginPath();
  ctx.moveTo(cx, cy - w * 0.2);
  ctx.lineTo(cx, cy + w * 0.1);
  ctx.stroke();
}

/** A sun tomato: a thick slice with its seeds. */
function tomato(ctx, cx, cy, w) {
  ctx.fillStyle = '#cf3f37';
  ctx.beginPath();
  ctx.ellipse(cx, cy, w / 2, w * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8675c';
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.36, w * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a196';
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * w * 0.2, cy + Math.sin(a) * w * 0.13, w * 0.055, w * 0.035, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#a92c26';
  ctx.lineWidth = Math.max(1.5, w * 0.026);
  ctx.beginPath();
  ctx.ellipse(cx, cy, w / 2, w * 0.34, 0, 0, Math.PI * 2);
  ctx.stroke();
}

/** Blue onion: three rings, pale in the middle. */
function onion(ctx, cx, cy, w) {
  const ring = (dx, dy, s, tone, edge) => {
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.ellipse(cx + dx, cy + dy, w * 0.17 * s, w * 0.13 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.lineWidth = Math.max(1, w * 0.018);
    ctx.stroke();
  };
  ring(-w * 0.2, w * 0.04, 1, '#8e63b5', '#6a4490');
  ring(w * 0.22, w * 0.02, 0.9, '#9c74c2', '#6a4490');
  ring(0, -w * 0.04, 1.05, '#b592d4', '#7b56a0');
}

/** A brine pickle: two green discs with their seeds. */
function pickle(ctx, cx, cy, w) {
  const disc = (dx, dy, s) => {
    ctx.fillStyle = '#6f9a3a';
    ctx.beginPath();
    ctx.ellipse(cx + dx, cy + dy, w * 0.2 * s, w * 0.18 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4e7126';
    ctx.lineWidth = Math.max(1, w * 0.02);
    ctx.stroke();
    ctx.fillStyle = '#a8c96a';
    ctx.beginPath();
    ctx.ellipse(cx + dx, cy + dy, w * 0.12 * s, w * 0.1 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2efbb';
    ctx.beginPath();
    ctx.ellipse(cx + dx - w * 0.05 * s, cy + dy - w * 0.03 * s, w * 0.03 * s, w * 0.02 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  disc(-w * 0.16, w * 0.04, 1);
  disc(w * 0.18, -w * 0.02, 0.92);
}

/** A pan egg: white with a bright yolk. */
function egg(ctx, cx, cy, w) {
  ctx.fillStyle = '#fdf6e6';
  ctx.beginPath();
  ctx.ellipse(cx, cy, w / 2, w * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ddd0b4';
  ctx.lineWidth = Math.max(1, w * 0.02);
  ctx.stroke();
  ctx.fillStyle = '#f5b32b';
  ctx.beginPath();
  ctx.ellipse(cx + w * 0.03, cy - w * 0.02, w * 0.15, w * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd469';
  ctx.beginPath();
  ctx.ellipse(cx - w * 0.02, cy - w * 0.06, w * 0.06, w * 0.05, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Ember sauce: a glossy swirl of pepper brine. */
function sauce(ctx, cx, cy, w) {
  ctx.fillStyle = '#d1522f';
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.4, cy);
  ctx.quadraticCurveTo(cx - w * 0.3, cy - w * 0.26, cx, cy - w * 0.2);
  ctx.quadraticCurveTo(cx + w * 0.34, cy - w * 0.14, cx + w * 0.36, cy + w * 0.04);
  ctx.quadraticCurveTo(cx + w * 0.16, cy + w * 0.24, cx - w * 0.08, cy + w * 0.2);
  ctx.quadraticCurveTo(cx - w * 0.3, cy + w * 0.16, cx - w * 0.4, cy);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9d3618';
  ctx.lineWidth = Math.max(1, w * 0.02);
  ctx.stroke();
  ctx.strokeStyle = '#ee7b4f';
  ctx.lineWidth = Math.max(1, w * 0.025);
  ctx.beginPath();
  ctx.arc(cx, cy, w * 0.16, 0.4, 4.2);
  ctx.stroke();
}

/** Every ingredient's drawing, by its key. */
const PAINTERS = { bun, flat, patty, cheese, greens, tomato, onion, pickle, egg, sauce };

/** One layer of food, centred at (cx, cy), `w` wide. */
export function drawLayer(ctx, key, cx, cy, w) {
  const painter = PAINTERS[key];
  if (!painter) return;
  painter(ctx, cx, cy, w);
}

/** A heap of an ingredient, for the larder bin: three layers, slightly offset. */
export function drawPile(ctx, key, cx, cy, w) {
  drawLayer(ctx, key, cx, cy + w * 0.16, w * 0.86);
  drawLayer(ctx, key, cx + w * 0.03, cy - w * 0.02, w * 0.92);
  drawLayer(ctx, key, cx - w * 0.02, cy - w * 0.18, w * 0.84);
}

/** The white china plate a dish is built on. */
export function drawPlate(ctx, cx, cy, r, tone = '#f6efe2') {
  shadow(ctx, cx, cy + r * 0.22, r * 0.92, r * 0.28, 0.3);
  ctx.fillStyle = tone;
  ctx.beginPath();
  ctx.ellipse(cx, cy, r, r * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#cfc4b0';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fffdf7';
  ctx.beginPath();
  ctx.ellipse(cx, cy - r * 0.03, r * 0.78, r * 0.46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e3dac8';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

/** A stack of layers on a plate, bottom first. */
export function drawStack(ctx, layers, cx, cy, r) {
  const gap = r * 0.3;
  const base = cy + r * 0.3;
  layers.forEach((key, i) => {
    const w = r * (1.45 - i * 0.04);
    const y = base - i * gap;
    drawLayer(ctx, key, cx, y, w);
  });
}

/** The steam rising off a dish that is ready to go out. */
export function drawSteam(ctx, cx, cy, t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 248, 235, 0.38)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * 26;
    const phase = t * 1.6 + i * 2.1;
    ctx.beginPath();
    ctx.moveTo(x, cy);
    ctx.quadraticCurveTo(x + Math.sin(phase) * 14, cy - 20, x + Math.sin(phase + 1.2) * 9, cy - 40);
    ctx.stroke();
  }
  ctx.restore();
}

/** A little sparkle, for the moment a dish is plated. */
export function drawSparkle(ctx, cx, cy, t) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(t * 2);
  ctx.fillStyle = 'rgba(255, 214, 128, 0.9)';
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(4, -12);
    ctx.lineTo(0, -26);
    ctx.lineTo(-4, -12);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
