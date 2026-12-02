// Soil: every plot keeps its own moisture and fertility, and both carry over from one day to the next.

import { SEASONS, seasonIndexOf } from './calendar.js';
import { cropById } from './crops.js';

const ROOT_DRINK = 0.6;
export const NIGHTS_TO_WITHER = 3;

export function makePlot() {
  return { crop: null, growth: 0, shown: 0, moisture: 0.45, fertility: 0.6, dryNights: 0, snail: false, dead: false };
}

export function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

export function soakSoil(plot, amount) {
  plot.moisture = clamp01(plot.moisture + amount);
  if (plot.moisture > 0.05) plot.dryNights = 0;
}

export function enrichSoil(plot, amount) {
  plot.fertility = clamp01(plot.fertility + amount);
}

// How fast a crop grows tonight because of its soil: thirsty roots stall, rich soil gives a bonus.
export function soilGrowthFactor(plot) {
  const water = plot.moisture >= 0.3 ? 1 : plot.moisture / 0.3;
  const food = plot.fertility >= 0.5 ? 1 + (plot.fertility - 0.5) * 0.6 : 0.45 + plot.fertility * 1.1;
  return water * food;
}

// Rain and snow soak every bed; then the sun and the roots drink the soil down for tomorrow.
export function carrySoilOvernight(plot, day, sky) {
  if (sky === 'rain') soakSoil(plot, 0.6);
  if (sky === 'snow') soakSoil(plot, 0.25);
  let loss = SEASONS[seasonIndexOf(day)].dryRate;
  if (sky === 'heat') loss += 0.1;
  if (plot.crop && !plot.dead) {
    const crop = cropById(plot.crop);
    loss += crop.thirst * ROOT_DRINK;
    plot.fertility = clamp01(plot.fertility - crop.feed / crop.days);
  }
  plot.moisture = clamp01(plot.moisture - loss);
}
