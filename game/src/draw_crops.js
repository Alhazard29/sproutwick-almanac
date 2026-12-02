// Hand-drawn crop art: every crop is recognisable at each growth stage, from seed mound to ripe harvest.
// Plants are drawn standing on their bed at (0,0) growing upward; produce icons are drawn for the inventory.

export const INK = '#4a3423';
const PLANT_SCALE = 1.22;

function ease(value) {
  const v = Math.max(0, Math.min(1, value));
  return v * v * (3 - 2 * v);
}

function span(growth, from, to) {
  return Math.max(0, Math.min(1, (growth - from) / (to - from)));
}

function outline(ctx, fill, width = 1.8) {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = width;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function leaf(ctx, x, y, length, width, angle, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.45, -width, length, 0);
  ctx.quadraticCurveTo(length * 0.45, width, 0, 0);
  outline(ctx, fill, 1.5);
  ctx.beginPath();
  ctx.moveTo(length * 0.12, 0);
  ctx.lineTo(length * 0.82, 0);
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function stalk(ctx, x0, y0, x1, y1, bend, width, color) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2 + bend, (y0 + y1) / 2, x1, y1);
  ctx.lineCap = 'round';
  ctx.lineWidth = width + 2.4;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

function ball(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  outline(ctx, fill);
}

function shine(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, -0.6, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fill();
}

function blossom(ctx, x, y, radius, petals, fill, heart) {
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * radius * 0.6, y + Math.sin(a) * radius * 0.6, radius * 0.55, radius * 0.32, a, 0, Math.PI * 2);
    outline(ctx, fill, 1.2);
  }
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.36, 0, Math.PI * 2);
  outline(ctx, heart, 1.2);
}

function cane(ctx, height) {
  stalk(ctx, -9, 0, 5, -height, 0, 2.6, '#c9a36a');
  stalk(ctx, 9, 0, -5, -height, 0, 2.6, '#b98f58');
}

function seedMound(ctx, growth) {
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 6, 0, Math.PI, 0);
  outline(ctx, '#8a5a3a', 1.4);
  if (growth > 0.03) stalk(ctx, 0, -4, 1, -6 - growth * 60, 0, 2, '#9ad05c');
}

function greens(mood) {
  if (mood === 'dry') return { light: '#c9c46a', mid: '#a5a04e', dark: '#8a8440' };
  return { light: '#a8dc5e', mid: '#6fb844', dark: '#3f8f3c' };
}

function drawRadishPlant(ctx, g, g3) {
  const s = ease(g);
  const root = span(g, 0.5, 1);
  if (root > 0) {
    ball(ctx, 0, -2 - root * 4, 6 + root * 9, 5 + root * 8, '#e24a72');
    shine(ctx, -4 - root * 2, -6 - root * 5, 2.5, 4);
  }
  const count = 2 + Math.round(s * 3);
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (i - (count - 1) / 2) * 0.42;
    leaf(ctx, 0, -6 - root * 8, 12 + s * 34, 5 + s * 7, a, i % 2 ? g3.mid : g3.light);
  }
}

function drawLettucePlant(ctx, g, g3) {
  const s = ease(g);
  const size = 9 + s * 27;
  const outer = 3 + Math.round(s * 4);
  for (let i = 0; i < outer; i++) {
    const a = -Math.PI + (i / (outer - 1)) * Math.PI;
    leaf(ctx, 0, -4, size * 1.15, size * 0.5, a, g3.mid);
  }
  if (g > 0.33) {
    for (let i = 0; i < 4; i++) {
      const a = -Math.PI * 0.85 + (i / 3) * Math.PI * 0.7;
      leaf(ctx, 0, -5, size * 0.85, size * 0.45, a, g3.light);
    }
  }
  if (g > 0.66) {
    const heart = span(g, 0.66, 1);
    ball(ctx, 0, -6 - size * 0.32, size * 0.4 * (0.6 + heart * 0.4), size * 0.36 * (0.6 + heart * 0.4), '#d6f08a');
    ctx.beginPath();
    ctx.arc(0, -6 - size * 0.32, size * 0.2, 0.2, Math.PI * 1.2);
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
}

function drawPeaPlant(ctx, g, g3) {
  const s = ease(g);
  cane(ctx, 30 + s * 70);
  const height = 14 + s * 84;
  const steps = 2 + Math.round(s * 5);
  for (let i = 1; i <= steps; i++) {
    const y = -(height * i) / steps;
    const side = i % 2 ? 1 : -1;
    stalk(ctx, side * -4, y + height / steps, side * 4, y, side * 6, 2.6, g3.mid);
    leaf(ctx, side * 4, y, 17 + s * 9, 8 + s * 4, side > 0 ? -0.5 : Math.PI + 0.5, g3.light);
    leaf(ctx, side * -3, y + 3, 13 + s * 8, 7 + s * 3, side > 0 ? Math.PI + 0.3 : -0.3, g3.mid);
    if (g > 0.6 && g < 1 && i > 1) blossom(ctx, side * -9, y + 5, 5.5, 5, '#fff7fb', '#f3a6c8');
    if (g >= 1 && i > 1) {
      ctx.save();
      ctx.translate(side * -10, y + 8);
      ctx.rotate(side * 0.35);
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.5, 12, 0, 0, Math.PI * 2);
      outline(ctx, '#86cf4c', 1.4);
      for (let p = -1; p <= 1; p++) shine(ctx, -1, p * 5, 1.4, 1.8);
      ctx.restore();
    }
  }
}

function drawCarrotPlant(ctx, g, g3) {
  const s = ease(g);
  const root = span(g, 0.55, 1);
  if (root > 0) {
    ctx.beginPath();
    ctx.moveTo(-5 - root * 6, -1);
    ctx.quadraticCurveTo(0, -8 - root * 9, 5 + root * 6, -1);
    ctx.closePath();
    outline(ctx, '#f28a2a');
  }
  const fronds = 3 + Math.round(s * 2);
  const height = 14 + s * 46;
  for (let i = 0; i < fronds; i++) {
    const lean = (i - (fronds - 1) / 2) * 9;
    const topX = lean * 1.7;
    const topY = -height + Math.abs(lean) * 0.5 - root * 5;
    ctx.beginPath();
    ctx.moveTo(lean * 0.2, -3 - root * 7);
    ctx.quadraticCurveTo(lean * 0.6, topY * 0.5, topX, topY);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = g3.dark;
    ctx.stroke();
    for (let k = 1; k <= 3; k++) {
      const px = lean * 0.2 + (topX - lean * 0.2) * (0.3 + k * 0.22);
      const py = -3 - root * 7 + (topY + 3 + root * 7) * (0.3 + k * 0.22);
      leaf(ctx, px, py, 8 + s * 6, 3.2, -Math.PI / 2 + 1.0, g3.mid);
      leaf(ctx, px, py, 8 + s * 6, 3.2, -Math.PI / 2 - 1.0, g3.light);
    }
  }
}

function drawTomatoPlant(ctx, g, g3) {
  const s = ease(g);
  const height = 16 + s * 82;
  stalk(ctx, 9, 0, 9, -24 - s * 80, 0, 2.6, '#c9a36a');
  stalk(ctx, 0, 0, -2, -height, 5, 3.4, g3.dark);
  const tiers = 2 + Math.round(s * 4);
  for (let i = 1; i <= tiers; i++) {
    const y = -(height * i) / (tiers + 0.4);
    const reach = (14 + s * 16) * (1 - (i / (tiers + 1)) * 0.45);
    leaf(ctx, -1, y, reach, reach * 0.36, Math.PI + 0.35, g3.mid);
    leaf(ctx, -1, y, reach, reach * 0.36, -0.35, g3.light);
    if (g > 0.5 && g < 0.75 && i % 2 === 0) blossom(ctx, 12, y + 6, 5, 5, '#ffe14a', '#f0a81e');
    if (g >= 0.75 && i >= 2 && i <= tiers - 1) {
      const red = g >= 1;
      const r = 5 + span(g, 0.75, 1) * 5;
      const fx = i % 2 ? -13 : 14;
      ball(ctx, fx, y + 11, r, r * 0.92, red ? '#e8412f' : '#8fc24a');
      shine(ctx, fx - r * 0.35, y + 11 - r * 0.35, r * 0.22, r * 0.34);
    }
  }
  leaf(ctx, -2, -height, 12 + s * 6, 5, -Math.PI / 2 - 0.3, g3.light);
}

function drawSunflowerPlant(ctx, g, g3) {
  const s = ease(g);
  const height = 16 + s * 112;
  stalk(ctx, 0, 0, 0, -height, 4, 3.6 + s * 1.6, g3.dark);
  const pairs = 1 + Math.round(s * 3);
  for (let i = 1; i <= pairs; i++) {
    const y = -(height * i) / (pairs + 1.2);
    const reach = 16 + s * 18;
    leaf(ctx, 1, y, reach, reach * 0.42, -0.5, g3.mid);
    leaf(ctx, 1, y - 5, reach, reach * 0.42, Math.PI + 0.5, g3.light);
  }
  if (g > 0.5 && g < 0.8) ball(ctx, 0, -height - 4, 7 + span(g, 0.5, 0.8) * 4, 8 + span(g, 0.5, 0.8) * 4, '#8fbf4a');
  if (g >= 0.8) {
    const open = span(g, 0.8, 1);
    const r = 13 + open * 11;
    blossom(ctx, 0, -height - 6, r, 14, '#ffc928', '#7a4a22');
    ctx.beginPath();
    ctx.arc(0, -height - 6, r * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = '#4f2e14';
    ctx.fill();
  }
}

function drawPumpkinPlant(ctx, g, g3) {
  const s = ease(g);
  const reach = 12 + s * 30;
  stalk(ctx, 0, -2, -reach, -8 - s * 6, 0, 2.6, g3.dark);
  stalk(ctx, 0, -2, reach, -6 - s * 4, 0, 2.6, g3.dark);
  const leaves = 2 + Math.round(s * 3);
  for (let i = 0; i < leaves; i++) {
    const x = -reach + (i / Math.max(1, leaves - 1)) * reach * 2;
    const size = 9 + s * 11;
    ball(ctx, x, -12 - s * 12 - (i % 2) * 6, size, size * 0.8, i % 2 ? g3.mid : g3.light);
    ctx.beginPath();
    ctx.moveTo(x, -12 - s * 12 - (i % 2) * 6 + size * 0.7);
    ctx.lineTo(x, -12 - s * 12 - (i % 2) * 6 - size * 0.4);
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  if (g > 0.4 && g < 0.66) blossom(ctx, 4, -9, 8, 5, '#ffcf3a', '#f09a1e');
  if (g >= 0.66) {
    const grown = span(g, 0.66, 1);
    drawPumpkinFruit(ctx, 2, -7 - grown * 12, 9 + grown * 17, g >= 1 ? '#f08a1c' : '#9cc04a');
  }
}

function drawPumpkinFruit(ctx, x, y, r, fill) {
  ball(ctx, x, y, r * 1.2, r, fill);
  ctx.lineWidth = 1.3;
  for (const k of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x + k * r, y, r * 0.42, r * 0.96, 0, 0, Math.PI * 2);
    ctx.globalAlpha = 0.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  stalk(ctx, x, y - r * 0.92, x + 3, y - r * 1.3, 0, 3, '#6d8f3a');
  shine(ctx, x - r * 0.55, y - r * 0.4, r * 0.14, r * 0.3);
}

function drawKalePlant(ctx, g, mood) {
  const s = ease(g);
  const dark = mood === 'dry' ? '#8f9a6a' : '#2f7d6b';
  const light = mood === 'dry' ? '#b0b884' : '#4fa58a';
  stalk(ctx, 0, 0, 0, -8 - s * 16, 0, 3.4, '#9bbf9a');
  const count = 3 + Math.round(s * 4);
  const length = 14 + s * 38;
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (i - (count - 1) / 2) * 0.4;
    ctx.save();
    ctx.translate(0, -6 - s * 12);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let k = 1; k <= 5; k++) ctx.quadraticCurveTo(length * (k - 0.5) / 5, -8 - s * 6 - (k % 2) * 5, (length * k) / 5, -(5 - k) * 1.6);
    for (let k = 4; k >= 0; k--) ctx.quadraticCurveTo(length * (k + 0.5) / 5, 8 + s * 6 + (k % 2) * 5, (length * k) / 5, (5 - k) * 0.4);
    outline(ctx, i % 2 ? dark : light, 1.5);
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(length * 0.85, 0);
    ctx.strokeStyle = '#d8efd9';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }
}

function drawWitheredPlant(ctx, g) {
  const height = 10 + ease(g) * 44;
  stalk(ctx, 0, 0, 8, -height, 10, 2.6, '#8c6a43');
  leaf(ctx, 6, -height * 0.6, 16, 5, 0.9, '#a98455');
  leaf(ctx, 3, -height * 0.4, 14, 5, Math.PI - 0.7, '#96744a');
  leaf(ctx, 8, -height, 13, 4, 1.3, '#a98455');
}

const PLANT_ART = {
  radish: drawRadishPlant,
  lettuce: drawLettucePlant,
  pea: drawPeaPlant,
  carrot: drawCarrotPlant,
  tomato: drawTomatoPlant,
  sunflower: drawSunflowerPlant,
  pumpkin: drawPumpkinPlant,
  kale: drawKalePlant,
};

// Draws one crop on its bed. growth runs 0..1, sway is a small angle from the breeze, mood is ok | dry | dead.
export function drawCropAtStage(ctx, cropId, growth, x, y, sway, mood) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(PLANT_SCALE, PLANT_SCALE);
  ctx.lineJoin = 'round';
  if (mood === 'dead') {
    drawWitheredPlant(ctx, growth);
  } else if (growth < 0.1) {
    seedMound(ctx, growth);
  } else {
    ctx.rotate(sway + (mood === 'dry' ? 0.16 : 0));
    PLANT_ART[cropId](ctx, growth, cropId === 'kale' ? mood : greens(mood));
  }
  ctx.restore();
}

// The harvested vegetable or flower, drawn inside a box about `size` wide for seed packets and the basket.
export function drawProduceIcon(ctx, cropId, x, y, size) {
  const u = size / 40;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(u, u);
  ctx.lineJoin = 'round';
  if (cropId === 'radish') {
    leaf(ctx, 0, -6, 16, 5, -Math.PI / 2 - 0.4, '#6fb844');
    leaf(ctx, 0, -6, 17, 5, -Math.PI / 2 + 0.35, '#a8dc5e');
    ball(ctx, 0, 4, 11, 11, '#e24a72');
    stalk(ctx, 0, 14, 2, 19, 0, 1.2, '#f3c9d6');
    shine(ctx, -4, 0, 2.4, 4);
  } else if (cropId === 'lettuce') {
    for (let i = 0; i < 5; i++) leaf(ctx, 0, 10, 20, 9, -Math.PI + (i / 4) * Math.PI, i % 2 ? '#6fb844' : '#a8dc5e');
    ball(ctx, 0, 0, 10, 9, '#d6f08a');
  } else if (cropId === 'pea') {
    ctx.rotate(-0.6);
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 7, 0, 0, Math.PI * 2);
    outline(ctx, '#86cf4c');
    for (let p = -1; p <= 1; p++) ball(ctx, p * 9, 0, 4, 4, '#b9ec7a');
  } else if (cropId === 'carrot') {
    leaf(ctx, 8, -9, 13, 4, -1.0, '#3f8f3c');
    leaf(ctx, 8, -9, 13, 4, -0.2, '#6fb844');
    ctx.beginPath();
    ctx.moveTo(12, -12);
    ctx.quadraticCurveTo(2, -14, -15, 14);
    ctx.quadraticCurveTo(10, 6, 12, -12);
    outline(ctx, '#f28a2a');
  } else if (cropId === 'tomato') {
    ball(ctx, 0, 2, 13, 12, '#e8412f');
    blossom(ctx, 0, -9, 6, 5, '#4f9c3c', '#3f8f3c');
    shine(ctx, -5, -2, 2.6, 4.5);
  } else if (cropId === 'sunflower') {
    blossom(ctx, 0, 0, 15, 14, '#ffc928', '#7a4a22');
  } else if (cropId === 'pumpkin') {
    drawPumpkinFruit(ctx, 0, 3, 13, '#f08a1c');
  } else {
    ctx.translate(0, 14);
    ctx.scale(0.62, 0.62);
    drawKalePlant(ctx, 0.7, 'ok');
  }
  ctx.restore();
}
