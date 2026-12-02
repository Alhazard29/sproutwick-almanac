// Instant feedback: water splashes, soil puffs, leaf confetti, floating words and harvests flying to the basket.

import { drawProduceIcon } from './draw_crops.js';

export function makeEffects() {
  return { sparks: [], words: [], flights: [], pour: 0 };
}

export function burst(effects, x, y, color, count, spread) {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + i * 0.7;
    const speed = spread * (0.5 + ((i * 37) % 10) / 14);
    effects.sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - spread * 0.8, life: 0.7, color, size: 3 + (i % 3) });
  }
}

export function floatWord(effects, x, y, text, color) {
  effects.words.push({ x: Math.max(96, x), y, text, color, life: 1.3 });
}

export function flyToBasket(effects, cropId, from, to) {
  effects.flights.push({ cropId, from, to, progress: 0 });
}

export function updateEffects(effects, dt) {
  effects.pour = Math.max(0, effects.pour - dt * 1.6);
  for (const spark of effects.sparks) {
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;
    spark.vy += 520 * dt;
    spark.life -= dt;
  }
  for (const word of effects.words) {
    word.y -= 34 * dt;
    word.life -= dt;
  }
  for (const flight of effects.flights) flight.progress += dt * 1.8;
  effects.sparks = effects.sparks.filter((spark) => spark.life > 0);
  effects.words = effects.words.filter((word) => word.life > 0);
  effects.flights = effects.flights.filter((flight) => flight.progress < 1);
}

export function drawEffects(ctx, effects) {
  for (const spark of effects.sparks) {
    ctx.globalAlpha = Math.min(1, spark.life * 2);
    ctx.fillStyle = spark.color;
    ctx.beginPath();
    ctx.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const flight of effects.flights) {
    const p = flight.progress;
    const x = flight.from.x + (flight.to.x - flight.from.x) * p;
    const y = flight.from.y + (flight.to.y - flight.from.y) * p - Math.sin(p * Math.PI) * 120;
    drawProduceIcon(ctx, flight.cropId, x, y, 40 - p * 8);
  }
  for (const word of effects.words) {
    ctx.globalAlpha = Math.min(1, word.life * 1.6);
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#fff8e6';
    ctx.strokeText(word.text, word.x, word.y);
    ctx.fillStyle = word.color;
    ctx.fillText(word.text, word.x, word.y);
  }
  ctx.globalAlpha = 1;
}
