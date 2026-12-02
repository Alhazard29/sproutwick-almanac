// Paints the garden itself: seasonal sky and scenery, the well, the market stall, three raised beds,
// soil that darkens when watered, every crop at its stage, snails, and the day's weather.

import { cropById, growthStageOf, GROWTH_STAGES, isRipe, daysUntilRipe } from './crops.js';
import { seasonIndexOf } from './calendar.js';
import { VIEW, PLOT, PANEL, WELL, STALL, plotRect, plotBase } from './layout.js';
import { drawCropAtStage, INK } from './draw_crops.js';

export const SEASON_PALETTES = [
  { skyTop: '#aee0f0', skyLow: '#eaf8e4', hill: '#9fd08a', lawn: '#b4dd82', lawnDark: '#97c96a', crown: '#f6b6cf', crownDark: '#ec8fb4', path: '#e6d3a3' },
  { skyTop: '#6cc5ee', skyLow: '#d6f2f4', hill: '#79bd62', lawn: '#93cf5c', lawnDark: '#78b84a', crown: '#4fa53f', crownDark: '#3a8a34', path: '#ecd9a0' },
  { skyTop: '#f0b872', skyLow: '#fcebc6', hill: '#c9a955', lawn: '#c6bd62', lawnDark: '#aba24e', crown: '#e9792a', crownDark: '#c95a1e', path: '#e0c48e' },
  { skyTop: '#b9cbe0', skyLow: '#eef4f9', hill: '#dfe8f0', lawn: '#eef3f7', lawnDark: '#d5dfe8', crown: '#f7fafc', crownDark: '#cfdbe6', path: '#dfe3e6' },
];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function inked(ctx, fill, width = 2) {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = width;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return 'rgb(' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',') + ')';
}

function drawSkyAndHills(ctx, palette, sky, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 200);
  gradient.addColorStop(0, palette.skyTop);
  gradient.addColorStop(1, palette.skyLow);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, PANEL.x, 200);
  if (sky === 'sun' || sky === 'heat') {
    const r = sky === 'heat' ? 34 : 28;
    ctx.save();
    ctx.translate(560, 52);
    ctx.rotate(time * 0.2);
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6);
      ctx.beginPath();
      ctx.moveTo(r + 6, -4);
      ctx.lineTo(r + 20, 0);
      ctx.lineTo(r + 6, 4);
      ctx.fillStyle = sky === 'heat' ? '#ff9a3a' : '#ffd24a';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    inked(ctx, sky === 'heat' ? '#ffb23a' : '#ffe06a');
    ctx.restore();
  }
  const cloudy = sky === 'cloud' || sky === 'rain' || sky === 'snow' || sky === 'frost';
  const clouds = cloudy ? [[190, 46, 1.2], [470, 34, 1], [640, 62, 1.25]] : [[250, 40, 0.9]];
  for (const [cx, cy, size] of clouds) {
    const x = cx + Math.sin(time * 0.15 + cx) * 14;
    ctx.beginPath();
    ctx.ellipse(x, cy, 46 * size, 17 * size, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 26 * size, cy + 6, 26 * size, 13 * size, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 28 * size, cy + 5, 28 * size, 14 * size, 0, 0, Math.PI * 2);
    ctx.fillStyle = sky === 'rain' ? '#aab7c6' : '#ffffff';
    ctx.globalAlpha = 0.92;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.bezierCurveTo(180, 96, 330, 150, 480, 128);
  ctx.bezierCurveTo(650, 100, 800, 150, PANEL.x, 120);
  ctx.lineTo(PANEL.x, 210);
  ctx.lineTo(0, 210);
  ctx.fillStyle = palette.hill;
  ctx.fill();
}

function drawTree(ctx, palette, x, y, bare) {
  ctx.beginPath();
  ctx.moveTo(x - 9, y);
  ctx.quadraticCurveTo(x - 4, y - 40, x - 7, y - 70);
  ctx.lineTo(x + 7, y - 70);
  ctx.quadraticCurveTo(x + 4, y - 40, x + 10, y);
  ctx.closePath();
  inked(ctx, '#8a5f3c');
  const puffs = [[-30, -84, 30], [28, -86, 32], [0, -112, 36], [-4, -76, 28]];
  for (const [dx, dy, r] of puffs) {
    ctx.beginPath();
    ctx.arc(x + dx, y + dy, bare ? r * 0.72 : r, 0, Math.PI * 2);
    inked(ctx, dx > 0 ? palette.crownDark : palette.crown, 1.8);
  }
}

function drawFence(ctx, palette) {
  ctx.fillStyle = palette.lawn;
  ctx.fillRect(0, 190, PANEL.x, VIEW.height - 190);
  for (let x = 6; x < PANEL.x; x += 34) {
    roundRect(ctx, x, 158, 14, 46, 4);
    inked(ctx, '#f4e8cf', 1.6);
  }
  ctx.fillStyle = '#e8d8b6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.fillRect(0, 170, PANEL.x, 7);
  ctx.strokeRect(-2, 170, PANEL.x + 4, 7);
  ctx.fillRect(0, 189, PANEL.x, 7);
  ctx.strokeRect(-2, 189, PANEL.x + 4, 7);
  ctx.fillStyle = palette.lawnDark;
  for (let i = 0; i < 46; i++) {
    const gx = (i * 197) % PANEL.x;
    const gy = 214 + ((i * 131) % 480);
    ctx.fillRect(gx, gy, 9, 3);
    ctx.fillRect(gx + 4, gy - 4, 3, 5);
  }
}

function drawWell(ctx, canIsLow, time) {
  const { x, y, width } = WELL;
  ctx.beginPath();
  ctx.moveTo(x + 2, y + 34);
  ctx.lineTo(x + width / 2, y);
  ctx.lineTo(x + width - 2, y + 34);
  ctx.closePath();
  inked(ctx, '#c2573c');
  ctx.fillStyle = '#8a5f3c';
  ctx.fillRect(x + 14, y + 32, 7, 44);
  ctx.fillRect(x + width - 21, y + 32, 7, 44);
  roundRect(ctx, x + 6, y + 70, width - 12, 40, 8);
  inked(ctx, '#b9b2a6');
  ctx.beginPath();
  ctx.ellipse(x + width / 2, y + 74, width / 2 - 8, 9, 0, 0, Math.PI * 2);
  inked(ctx, '#5aa7d8');
  ctx.strokeStyle = 'rgba(74,52,35,0.35)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 14 + i * 22, y + 86);
    ctx.lineTo(x + 30 + i * 22, y + 86);
    ctx.moveTo(x + 22 + i * 22, y + 98);
    ctx.lineTo(x + 38 + i * 22, y + 98);
    ctx.stroke();
  }
  if (canIsLow) {
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1f6fa8';
    ctx.fillText('Refill! (R)', x + width / 2, y - 6 + Math.sin(time * 5) * 2);
  }
}

function drawMarketStall(ctx, isFair, time) {
  const { x, y, width } = STALL;
  ctx.fillStyle = '#8a5f3c';
  ctx.fillRect(x + 8, y + 40, 7, 92);
  ctx.fillRect(x + width - 15, y + 40, 7, 92);
  roundRect(ctx, x + 4, y + 86, width - 8, 48, 6);
  inked(ctx, '#d9b27a');
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(x + (i * width) / 6, y + 16);
    ctx.lineTo(x + ((i + 1) * width) / 6, y + 16);
    ctx.lineTo(x + ((i + 1) * width) / 6, y + 46);
    ctx.quadraticCurveTo(x + ((i + 0.5) * width) / 6, y + 58, x + (i * width) / 6, y + 46);
    ctx.closePath();
    inked(ctx, i % 2 ? '#fff4dc' : '#d9573c', 1.6);
  }
  roundRect(ctx, x + 34, y + 96, width - 68, 26, 5);
  inked(ctx, '#fff4dc', 1.6);
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.fillText(isFair ? 'FAIR DAY' : 'MARKET', x + width / 2, y + 114);
  if (isFair) {
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(x + 10 + i * 32, y + 4);
      ctx.lineTo(x + 26 + i * 32, y + 4);
      ctx.lineTo(x + 18 + i * 32, y + 18 + Math.sin(time * 4 + i) * 2);
      ctx.closePath();
      inked(ctx, ['#e9b530', '#5aa7d8', '#e24a72'][i % 3], 1.4);
    }
  }
}

function drawScarecrow(ctx, x, y, time) {
  const lean = Math.sin(time * 1.3) * 0.04;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(lean);
  ctx.fillStyle = '#8a5f3c';
  ctx.fillRect(-3, -70, 6, 70);
  ctx.fillRect(-30, -52, 60, 5);
  roundRect(ctx, -16, -56, 32, 34, 5);
  inked(ctx, '#5a86b8', 1.8);
  ctx.beginPath();
  ctx.arc(0, -68, 12, 0, Math.PI * 2);
  inked(ctx, '#f1d9a0', 1.8);
  ctx.beginPath();
  ctx.moveTo(-18, -76);
  ctx.lineTo(18, -76);
  ctx.lineTo(8, -94);
  ctx.lineTo(-8, -94);
  ctx.closePath();
  inked(ctx, '#c98a3c', 1.8);
  ctx.restore();
}

function drawBedFrame(ctx, bedTop, palette) {
  const x = PLOT.left - 14;
  const w = PLOT.width * PLOT.perBed + 28;
  ctx.fillStyle = 'rgba(60,40,20,0.16)';
  roundRect(ctx, x + 4, bedTop - 4, w, PLOT.height + 26, 12);
  ctx.fill();
  roundRect(ctx, x, bedTop - 10, w, PLOT.height + 24, 12);
  inked(ctx, '#b07a4a', 2.4);
  ctx.fillStyle = palette.path;
  ctx.fillRect(x + 20, bedTop + PLOT.height + 22, w - 40, 10);
}

function drawSoil(ctx, plot, rect, isFocus, snowy) {
  const inner = { x: rect.x + 4, y: rect.y + 2, w: rect.width - 8, h: rect.height - 6 };
  roundRect(ctx, inner.x, inner.y, inner.w, inner.h, 9);
  ctx.fillStyle = mix('#c79a6a', '#5b3a26', plot.moisture);
  ctx.fill();
  ctx.fillStyle = mix('#dcbc90', '#3c2416', plot.fertility);
  for (let i = 0; i < 9; i++) {
    const sx = inner.x + 10 + ((i * 41 + 13) % (inner.w - 22));
    const sy = inner.y + 8 + ((i * 29 + 7) % (inner.h - 32));
    ctx.beginPath();
    ctx.ellipse(sx, sy, 3.2, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (snowy && !plot.crop) {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    roundRect(ctx, inner.x + 6, inner.y + 5, inner.w - 12, 14, 7);
    ctx.fill();
  }
  roundRect(ctx, inner.x, inner.y, inner.w, inner.h, 9);
  ctx.lineWidth = isFocus ? 4 : 1.6;
  ctx.strokeStyle = isFocus ? '#fff3b0' : INK;
  ctx.stroke();
  const barY = inner.y + inner.h - 11;
  ctx.fillStyle = 'rgba(40,24,12,0.55)';
  ctx.fillRect(inner.x + 8, barY, 36, 6);
  ctx.fillRect(inner.x + inner.w - 44, barY, 36, 6);
  ctx.fillStyle = '#58b8f0';
  ctx.fillRect(inner.x + 8, barY, 36 * plot.moisture, 6);
  ctx.fillStyle = '#e8c04a';
  ctx.fillRect(inner.x + inner.w - 44, barY, 36 * plot.fertility, 6);
}

function drawSnail(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x + Math.sin(time * 2) * 2, y);
  roundRect(ctx, -14, -6, 26, 8, 4);
  inked(ctx, '#e9c98a', 1.5);
  ctx.beginPath();
  ctx.arc(-2, -10, 9, 0, Math.PI * 2);
  inked(ctx, '#b4683c', 1.5);
  ctx.beginPath();
  ctx.arc(-2, -10, 4, 0, Math.PI * 1.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(10, -6);
  ctx.lineTo(13, -14);
  ctx.moveTo(7, -6);
  ctx.lineTo(8, -14);
  ctx.stroke();
  ctx.restore();
}

function drawRipeSparkle(ctx, x, y, time) {
  const pulse = 5 + Math.sin(time * 6 + x) * 1.6;
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 ? pulse * 0.4 : pulse * 1.3;
    ctx.lineTo(Math.cos((i * Math.PI) / 4) * r, Math.sin((i * Math.PI) / 4) * r);
  }
  ctx.closePath();
  inked(ctx, '#fff3a0', 1.2);
  ctx.restore();
}

function drawPlotLabel(ctx, state, plotIndex) {
  const plot = state.plots[plotIndex];
  const rect = plotRect(plotIndex);
  let text = 'Empty bed';
  if (plot.crop) {
    const crop = cropById(plot.crop);
    const days = daysUntilRipe(plot, seasonIndexOf(state.day));
    const stage = plot.dead ? 'Withered' : GROWTH_STAGES[growthStageOf(plot.growth)];
    const eta = plot.dead || plot.growth >= 1 ? '' : days === Infinity ? ' - too cold' : ' - ' + days + 'd';
    text = crop.name + ': ' + stage + eta;
  }
  ctx.font = 'bold 13px Georgia, serif';
  const w = ctx.measureText(text).width + 16;
  const x = Math.min(PANEL.x - w - 6, Math.max(6, rect.x + rect.width / 2 - w / 2));
  roundRect(ctx, x, rect.y + rect.height + 12, w, 22, 6);
  inked(ctx, '#fff8e6', 1.4);
  ctx.fillStyle = INK;
  ctx.textAlign = 'left';
  ctx.fillText(text, x + 8, rect.y + rect.height + 28);
}

function drawWeatherOverGarden(ctx, sky, time) {
  if (sky === 'rain') {
    ctx.strokeStyle = 'rgba(70,130,190,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 70; i++) {
      const x = (i * 97 + time * 240) % PANEL.x;
      const y = (i * 61 + time * 620) % VIEW.height;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 6, y + 18);
      ctx.stroke();
    }
  }
  if (sky === 'snow') {
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    for (let i = 0; i < 80; i++) {
      const x = (i * 113 + Math.sin(time + i) * 18 + PANEL.x) % PANEL.x;
      const y = (i * 71 + time * 60) % VIEW.height;
      ctx.beginPath();
      ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (sky === 'heat') {
    ctx.fillStyle = 'rgba(255,170,60,0.08)';
    ctx.fillRect(0, 0, PANEL.x, VIEW.height);
  }
  if (sky === 'frost') {
    ctx.fillStyle = 'rgba(190,220,255,0.14)';
    ctx.fillRect(0, 0, PANEL.x, VIEW.height);
  }
}

// One full picture of the garden for this frame.
export function drawGardenScene(ctx, state, time, hoverPlot) {
  const season = seasonIndexOf(state.day);
  const palette = SEASON_PALETTES[season];
  const sky = state.weather[state.day];
  drawSkyAndHills(ctx, palette, sky, time);
  drawTree(ctx, palette, 330, 196, season === 3);
  drawTree(ctx, palette, 640, 190, season === 3);
  drawFence(ctx, palette);
  drawWell(ctx, state.canWater === 0, time);
  drawScarecrow(ctx, 196, 204, time);
  drawMarketStall(ctx, (state.day % 7) === 6, time);
  for (let bed = 0; bed < PLOT.bedTops.length; bed++) {
    drawBedFrame(ctx, PLOT.bedTops[bed], palette);
    for (let column = 0; column < PLOT.perBed; column++) {
      const i = bed * PLOT.perBed + column;
      drawSoil(ctx, state.plots[i], plotRect(i), i === hoverPlot, season === 3);
    }
    for (let column = 0; column < PLOT.perBed; column++) {
      const i = bed * PLOT.perBed + column;
      const plot = state.plots[i];
      if (!plot.crop) continue;
      const base = plotBase(i);
      const mood = plot.dead ? 'dead' : plot.moisture < 0.12 ? 'dry' : 'ok';
      drawCropAtStage(ctx, plot.crop, plot.shown, base.x, base.y, Math.sin(time * 1.6 + i * 1.7) * 0.035, mood);
      if (isRipe(plot) && plot.shown >= 0.98) drawRipeSparkle(ctx, base.x + 30, base.y - 58, time);
      if (plot.snail) drawSnail(ctx, base.x - 24, base.y + 4, time);
    }
  }
  drawWeatherOverGarden(ctx, sky, time);
  if (hoverPlot >= 0) drawPlotLabel(ctx, state, hoverPlot);
}
