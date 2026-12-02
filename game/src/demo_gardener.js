// A scripted gardener that plays by the real rules. It tends the garden behind the title screen
// and plays the days that lead up to each screenshot, so every picture is a real game state.

import { CROPS, cropById, isRipe } from './crops.js';
import { seasonIndexOf, dayOfSeason, isFairDay } from './calendar.js';
import { plantSeed, waterPlot, refillCan, harvestCrop, spreadCompost, clearPlot, pickSnail } from './gardening.js';
import { buySeed, sellBasket, basketCount } from './market.js';
import { endDay } from './night.js';

const SEASON_PLANS = [
  ['lettuce', 'pea', 'carrot', 'radish'],
  ['tomato', 'sunflower', 'pumpkin', 'carrot', 'sunflower', 'tomato'],
  ['pumpkin', 'carrot', 'lettuce', 'kale', 'radish'],
  ['kale', 'carrot', 'radish'],
];

function ripensBeforeFrost(crop, day) {
  if (crop.hardy) return true;
  const season = seasonIndexOf(day);
  const nightsLeft = 20 - day;
  return crop.days / Math.max(0.1, crop.fit[season]) <= nightsLeft;
}

function chooseSeedToSow(state, plotNumber) {
  const plan = SEASON_PLANS[seasonIndexOf(state.day)];
  for (let turn = 0; turn < plan.length; turn++) {
    const crop = cropById(plan[(turn + plotNumber) % plan.length]);
    if (!ripensBeforeFrost(crop, state.day)) continue;
    if (state.seeds[crop.id] > 0 || state.coins >= crop.seedCost) return crop;
  }
  return null;
}

function tendBeds(state) {
  const season = seasonIndexOf(state.day);
  state.plots.forEach((plot, i) => {
    if (plot.snail) pickSnail(state, i);
    if (plot.dead) clearPlot(state, i);
    if (!isRipe(plot)) return;
    const crop = cropById(plot.crop);
    harvestCrop(state, i);
    // A regrowing crop that dislikes the new season makes way for something better.
    if (plot.crop && crop.fit[season] < 0.7) clearPlot(state, i);
  });
}

function sowEmptyBeds(state) {
  state.plots.forEach((plot, i) => {
    if (plot.crop || state.energy <= 3) return;
    const crop = chooseSeedToSow(state, i);
    if (!crop) return;
    if (state.seeds[crop.id] <= 0) buySeed(state, crop.id);
    plantSeed(state, i, crop.id);
  });
}

function waterBedsDrierThan(state, level) {
  if (state.weather[state.day] === 'rain' || state.weather[state.day] === 'snow') return;
  const thirsty = state.plots
    .map((plot, i) => ({ plot, i }))
    .filter(({ plot }) => plot.crop && !plot.dead && plot.moisture < level)
    .sort((a, b) => a.plot.moisture - b.plot.moisture);
  for (const { plot, i } of thirsty) {
    if (state.energy <= 0) break;
    if (plot.fertility < 0.6 && state.compost > 0 && state.energy > 1) spreadCompost(state, i);
    if (state.canWater <= 0) refillCan(state);
    waterPlot(state, i);
  }
}

export function gardenOneDay(state) {
  tendBeds(state);
  const holdForFair = dayOfSeason(state.day) >= 5 && !isFairDay(state.day) && state.coins >= 30;
  if (basketCount(state) > 0 && !holdForFair) sellBasket(state);
  waterBedsDrierThan(state, 0.3);
  sowEmptyBeds(state);
  waterBedsDrierThan(state, 0.55);
  state.events.length = 0;
}

// Plays whole days, nights included, until the calendar reaches `untilDay`.
export function gardenUntilDay(state, untilDay) {
  state.phase = 'day';
  while (state.day < untilDay && state.phase !== 'fair') {
    gardenOneDay(state);
    endDay(state);
    if (state.phase === 'night') state.phase = 'day';
  }
  for (const plot of state.plots) plot.shown = plot.growth;
  state.events.length = 0;
  return state;
}

// A lazy day: only snails and watering, so ripe crops stay standing in the beds overnight.
export function waterOnlyDay(state) {
  state.plots.forEach((plot, i) => {
    if (plot.snail) pickSnail(state, i);
  });
  waterBedsDrierThan(state, 0.55);
  endDay(state);
  if (state.phase === 'night') state.phase = 'day';
  for (const plot of state.plots) plot.shown = plot.growth;
  state.events.length = 0;
  return state;
}

export function seedPacketsOwned(state) {
  return CROPS.reduce((count, crop) => count + state.seeds[crop.id], 0);
}
