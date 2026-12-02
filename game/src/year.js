// A new garden year: starting seeds and coins, and the ribbons the Harvest Fair hands out at year's end.

import { makeRandom } from './rng.js';
import { forecastYear } from './calendar.js';
import { makePlot } from './soil.js';

export const PLOT_COUNT = 24;
export const ENERGY_PER_DAY = 16;
export const CAN_CAPACITY = 8;

export const RIBBONS = [
  { name: 'Gold Ribbon', goal: 2600, color: '#e9b530' },
  { name: 'Silver Ribbon', goal: 1800, color: '#b9c2c9' },
  { name: 'Bronze Ribbon', goal: 1000, color: '#c98250' },
];

export function ribbonFor(earned) {
  return RIBBONS.find((ribbon) => earned >= ribbon.goal) || null;
}

export function nextRibbonGoal(earned) {
  const ahead = RIBBONS.filter((ribbon) => earned < ribbon.goal);
  return ahead.length ? ahead[ahead.length - 1] : RIBBONS[0];
}

export function startNewYear(seed) {
  const random = makeRandom(seed);
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) {
    const plot = makePlot();
    plot.moisture = 0.35 + random() * 0.25;
    plot.fertility = 0.5 + random() * 0.2;
    plots.push(plot);
  }
  return {
    seed,
    random,
    phase: 'title',
    day: 0,
    weather: forecastYear(random),
    energy: ENERGY_PER_DAY,
    coins: 24,
    earned: 0,
    seeds: { radish: 5, lettuce: 3, pea: 2, carrot: 0, tomato: 0, sunflower: 0, pumpkin: 0, kale: 0 },
    basket: { radish: 0, lettuce: 0, pea: 0, carrot: 0, tomato: 0, sunflower: 0, pumpkin: 0, kale: 0 },
    compost: 2,
    scraps: 0,
    canWater: CAN_CAPACITY,
    tool: 'seeds',
    seedChoice: 'radish',
    plots,
    focus: 0,
    report: null,
    events: [],
    tally: { planted: 0, watered: 0, harvested: 0, lost: 0, snails: 0 },
  };
}
