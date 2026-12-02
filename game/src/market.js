// The market stall: buy seed packets and compost, sell the harvest basket at today's prices.

import { CROPS, cropById } from './crops.js';
import { priceToday, seasonIndexOf } from './calendar.js';

export const COMPOST_COST = 6;

export function basketValue(state) {
  let coins = 0;
  for (const crop of CROPS) coins += state.basket[crop.id] * priceToday(crop.id, state.day);
  return coins;
}

export function basketCount(state) {
  let count = 0;
  for (const crop of CROPS) count += state.basket[crop.id];
  return count;
}

export function sellBasket(state) {
  const coins = basketValue(state);
  if (coins <= 0) {
    state.events.push({ kind: 'nope', plotIndex: -1, text: 'Basket is empty' });
    return 0;
  }
  for (const crop of CROPS) state.basket[crop.id] = 0;
  state.coins += coins;
  state.earned += coins;
  state.events.push({ kind: 'sell', plotIndex: -1, text: '+' + coins + ' coins' });
  return coins;
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (state.coins < crop.seedCost) {
    state.events.push({ kind: 'nope', plotIndex: -1, text: 'Not enough coins' });
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  state.events.push({ kind: 'buy', plotIndex: -1, text: crop.name + ' seed' });
  return true;
}

export function buyCompost(state) {
  if (state.coins < COMPOST_COST) {
    state.events.push({ kind: 'nope', plotIndex: -1, text: 'Not enough coins' });
    return false;
  }
  state.coins -= COMPOST_COST;
  state.compost += 1;
  state.events.push({ kind: 'buy', plotIndex: -1, text: 'Compost' });
  return true;
}

export function canPlantNow(cropId, day) {
  return cropById(cropId).fit[seasonIndexOf(day)] > 0;
}
