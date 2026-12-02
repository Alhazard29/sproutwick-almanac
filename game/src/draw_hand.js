// The gardener's gloved hand follows the pointer and holds the tool in use:
// a watering can that tips and pours, a seed packet, a harvest basket, a compost scoop or a trowel.

import { INK, drawProduceIcon } from './draw_crops.js';
import { CAN_CAPACITY } from './year.js';

function inked(ctx, fill, width = 2) {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = width;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function drawGlove(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.roundRect(-12, 8, 24, 20, 5);
  inked(ctx, '#d9573c');
  ctx.beginPath();
  ctx.roundRect(-15, -14, 30, 28, 11);
  inked(ctx, '#f6c453');
  ctx.beginPath();
  ctx.roundRect(-22, -8, 13, 18, 6);
  inked(ctx, '#f6c453');
  ctx.strokeStyle = 'rgba(74,52,35,0.4)';
  ctx.lineWidth = 1.4;
  for (const fx of [-6, 1, 8]) {
    ctx.beginPath();
    ctx.moveTo(fx, -12);
    ctx.lineTo(fx, -2);
    ctx.stroke();
  }
  ctx.restore();
}

// The watering can in hand. `pour` runs 0..1 while water is falling; `fill` is how full the can is.
export function drawWateringCanInHand(ctx, x, y, pour, fill, time) {
  ctx.save();
  ctx.translate(x + 46, y - 64);
  ctx.rotate(-0.18 - pour * 0.5);
  ctx.beginPath();
  ctx.moveTo(-26, -6);
  ctx.lineTo(-74, -30);
  ctx.lineTo(-70, -40);
  ctx.lineTo(-24, -22);
  ctx.closePath();
  inked(ctx, '#4f9fc9');
  ctx.beginPath();
  ctx.ellipse(-76, -37, 7, 13, -0.5, 0, Math.PI * 2);
  inked(ctx, '#8fc9e6');
  ctx.beginPath();
  ctx.roundRect(-30, -34, 62, 60, 10);
  inked(ctx, '#5fb3dc', 2.4);
  ctx.fillStyle = '#2f86b8';
  ctx.fillRect(-27, 22 - 52 * fill, 56, 52 * fill > 3 ? 4 : 0);
  ctx.beginPath();
  ctx.ellipse(1, -34, 31, 7, 0, 0, Math.PI * 2);
  inked(ctx, '#3f8fba');
  ctx.beginPath();
  ctx.arc(34, -4, 22, -Math.PI / 2, Math.PI / 2);
  ctx.lineWidth = 9;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#8fc9e6';
  ctx.stroke();
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(Math.round(fill * CAN_CAPACITY) + '/' + CAN_CAPACITY, 1, 4);
  drawGlove(ctx, 54, -2, 0.3);
  ctx.restore();
  if (pour > 0) {
    for (let i = 0; i < 9; i++) {
      const phase = (time * 2.2 + i / 9) % 1;
      const dx = x - 34 + (i % 3) * 9 + phase * 12;
      const dy = y - 86 + phase * 78;
      ctx.beginPath();
      ctx.ellipse(dx, dy, 2.6, 5, 0.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(88,184,240,' + (1 - phase * 0.5) + ')';
      ctx.fill();
    }
  }
}

function drawSeedPacketInHand(ctx, x, y, cropId, time) {
  ctx.save();
  ctx.translate(x + 30, y - 50);
  ctx.rotate(-0.5);
  ctx.beginPath();
  ctx.roundRect(-22, -30, 44, 58, 5);
  inked(ctx, '#fff4dc', 2.2);
  ctx.fillStyle = '#d9573c';
  ctx.fillRect(-21, -29, 42, 11);
  drawProduceIcon(ctx, cropId, 0, 6, 30);
  drawGlove(ctx, 12, 34, 0.5);
  ctx.restore();
  for (let i = 0; i < 3; i++) {
    const phase = (time * 1.5 + i / 3) % 1;
    ctx.beginPath();
    ctx.ellipse(x - 2 + i * 5, y - 34 + phase * 30, 2.4, 3.4, 0.4, 0, Math.PI * 2);
    inked(ctx, '#c9a36a', 1);
  }
}

function drawBasketInHand(ctx, x, y) {
  ctx.save();
  ctx.translate(x + 34, y - 30);
  ctx.beginPath();
  ctx.arc(0, -6, 26, Math.PI, 0);
  ctx.lineWidth = 7;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#c9925a';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-30, -6);
  ctx.lineTo(30, -6);
  ctx.lineTo(22, 24);
  ctx.lineTo(-22, 24);
  ctx.closePath();
  inked(ctx, '#d9a86a', 2.2);
  ctx.strokeStyle = 'rgba(74,52,35,0.45)';
  ctx.lineWidth = 1.4;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 10, -4);
    ctx.lineTo(i * 8, 22);
    ctx.stroke();
  }
  drawGlove(ctx, 0, -34, Math.PI);
  ctx.restore();
}

function drawTrowelInHand(ctx, x, y, isScoop) {
  ctx.save();
  ctx.translate(x + 26, y - 40);
  ctx.rotate(0.7);
  ctx.beginPath();
  ctx.moveTo(-9, 12);
  ctx.quadraticCurveTo(-12, 40, 0, 52);
  ctx.quadraticCurveTo(12, 40, 9, 12);
  ctx.closePath();
  inked(ctx, '#c9d2d8', 2.2);
  if (isScoop) {
    ctx.beginPath();
    ctx.ellipse(0, 30, 9, 13, 0, 0, Math.PI * 2);
    inked(ctx, '#5b3a26', 1.6);
  }
  ctx.beginPath();
  ctx.roundRect(-4, -22, 8, 36, 4);
  inked(ctx, '#b4683c');
  drawGlove(ctx, 0, -18, 0);
  ctx.restore();
}

// Over the panel and toolbar the glove simply points.
export function drawPointingGlove(ctx, pointer) {
  drawGlove(ctx, pointer.x + 10, pointer.y + 16, -0.5);
}

// Draws whatever the gardener is holding at the pointer.
export function drawHandWithTool(ctx, state, pointer, pour, time) {
  if (state.tool === 'water') drawWateringCanInHand(ctx, pointer.x, pointer.y, pour, state.canWater / CAN_CAPACITY, time);
  else if (state.tool === 'seeds') drawSeedPacketInHand(ctx, pointer.x, pointer.y, state.seedChoice, time);
  else if (state.tool === 'harvest') drawBasketInHand(ctx, pointer.x, pointer.y);
  else drawTrowelInHand(ctx, pointer.x, pointer.y, state.tool === 'compost');
}
