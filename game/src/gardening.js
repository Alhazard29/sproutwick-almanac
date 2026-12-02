// The gardener's daily jobs on the beds: plant a seed, water, harvest, spread compost, clear, pick snails.
// Every job answers at once and reports what happened through state.events for sound and sparkle.

import { cropById, isRipe } from './crops.js';
import { seasonIndexOf } from './calendar.js';
import { soakSoil, enrichSoil } from './soil.js';
import { CAN_CAPACITY } from './year.js';

export const TOOLS = ['seeds', 'water', 'harvest', 'compost', 'trowel'];
export const TOOL_NAMES = { seeds: 'Sow', water: 'Water', harvest: 'Harvest', compost: 'Compost', trowel: 'Trowel' };

function say(state, kind, plotIndex, text) {
  state.events.push({ kind, plotIndex, text });
  return kind !== 'nope';
}

function spendEnergy(state, plotIndex) {
  if (state.energy <= 0) return say(state, 'nope', plotIndex, 'Too tired - end the day');
  state.energy -= 1;
  return true;
}

export function plantSeed(state, plotIndex, cropId = state.seedChoice) {
  const plot = state.plots[plotIndex];
  const crop = cropById(cropId);
  if (plot.crop) return say(state, 'nope', plotIndex, 'Bed is taken');
  if (state.seeds[cropId] <= 0) return say(state, 'nope', plotIndex, 'No ' + crop.name + ' seeds');
  if (crop.fit[seasonIndexOf(state.day)] <= 0) return say(state, 'nope', plotIndex, 'Too cold for ' + crop.name);
  if (!spendEnergy(state, plotIndex)) return false;
  state.seeds[cropId] -= 1;
  Object.assign(plot, { crop: cropId, growth: 0, shown: 0, dryNights: 0, snail: false, dead: false });
  state.tally.planted += 1;
  return say(state, 'plant', plotIndex, crop.name);
}

export function waterPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (state.canWater <= 0) return say(state, 'nope', plotIndex, 'Can is empty - visit the well');
  if (plot.moisture >= 0.95) return say(state, 'nope', plotIndex, 'Soil is soaked');
  if (!spendEnergy(state, plotIndex)) return false;
  state.canWater -= 1;
  soakSoil(plot, 0.55);
  state.tally.watered += 1;
  return say(state, 'water', plotIndex, '');
}

export function refillCan(state) {
  if (state.canWater >= CAN_CAPACITY) return say(state, 'nope', -1, 'Can is full');
  state.canWater = CAN_CAPACITY;
  return say(state, 'refill', -1, 'Can refilled');
}

export function harvestCrop(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!isRipe(plot)) return say(state, 'nope', plotIndex, plot.crop ? 'Not ripe yet' : 'Nothing to pick');
  if (!spendEnergy(state, plotIndex)) return false;
  const crop = cropById(plot.crop);
  state.basket[crop.id] += 1;
  state.tally.harvested += 1;
  state.scraps += 1;
  if (state.scraps >= 5) {
    state.scraps = 0;
    state.compost += 1;
  }
  if (crop.regrow > 0) {
    plot.growth = 1 - crop.regrow / crop.days;
    plot.shown = plot.growth;
  } else {
    Object.assign(plot, { crop: null, growth: 0, shown: 0 });
  }
  return say(state, 'harvest', plotIndex, crop.id);
}

export function spreadCompost(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (state.compost <= 0) return say(state, 'nope', plotIndex, 'No compost left');
  if (plot.fertility >= 0.95) return say(state, 'nope', plotIndex, 'Soil is rich already');
  if (!spendEnergy(state, plotIndex)) return false;
  state.compost -= 1;
  enrichSoil(plot, 0.4);
  return say(state, 'compost', plotIndex, '');
}

export function clearPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot.crop) return say(state, 'nope', plotIndex, 'Nothing to dig up');
  if (!spendEnergy(state, plotIndex)) return false;
  if (plot.dead) enrichSoil(plot, 0.1);
  Object.assign(plot, { crop: null, growth: 0, shown: 0, dead: false, snail: false });
  return say(state, 'clear', plotIndex, '');
}

export function pickSnail(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot.snail) return false;
  plot.snail = false;
  state.tally.snails += 1;
  return say(state, 'snail', plotIndex, 'Snail moved out');
}

// One click or key press on a bed: snails first, then whatever tool is in hand.
export function useToolOnPlot(state, plotIndex) {
  if (state.plots[plotIndex].snail) return pickSnail(state, plotIndex);
  if (state.tool === 'seeds') return plantSeed(state, plotIndex);
  if (state.tool === 'water') return waterPlot(state, plotIndex);
  if (state.tool === 'harvest') return harvestCrop(state, plotIndex);
  if (state.tool === 'compost') return spreadCompost(state, plotIndex);
  return clearPlot(state, plotIndex);
}
