// Screenshot scenes. Each one is reached by playing real days with the scripted gardener and then
// doing a few real jobs by hand, so the pictures show true game states. Open index.html?photo=1..4.

import { isRipe } from './crops.js';
import { startNewYear } from './year.js';
import { gardenUntilDay, waterOnlyDay } from './demo_gardener.js';
import { plantSeed, waterPlot, harvestCrop, refillCan, pickSnail } from './gardening.js';
import { buySeed, sellBasket } from './market.js';
import { showFeedback } from './day_flow.js';
import { plotRect } from './layout.js';

function aimHandAt(game, plotIndex, dx = 0, dy = 0) {
  const rect = plotRect(plotIndex);
  game.pointer = { x: rect.x + rect.width / 2 + dx, y: rect.y + rect.height / 2 + dy };
  game.hoverPlot = plotIndex;
  game.state.focus = plotIndex;
}

function harvestRipeCrops(state, limit) {
  let picked = 0;
  state.plots.forEach((plot, i) => {
    if (plot.snail) pickSnail(state, i);
    if (picked < limit && isRipe(plot) && harvestCrop(state, i)) picked += 1;
  });
  return picked;
}

function settle(game, keepFlights) {
  showFeedback(game);
  for (const plot of game.state.plots) plot.shown = plot.growth;
  game.effects.sparks.length = 0;
  for (const word of game.effects.words) word.life = 1;
  for (const flight of game.effects.flights) flight.progress = 0.45;
  if (!keepFlights) game.effects.flights.length = 0;
}

function quietly(game) {
  game.state.events.length = 0;
}

function autumnFairWateringScene(game) {
  const state = waterOnlyDay(gardenUntilDay(startNewYear(2), 19));
  game.state = state;
  harvestRipeCrops(state, 5);
  for (const id of ['kale', 'kale', 'carrot', 'carrot', 'radish', 'pumpkin', 'lettuce', 'pea', 'tomato', 'sunflower']) buySeed(state, id);
  state.tool = 'water';
  refillCan(state);
  quietly(game);
  const thirsty = state.plots.map((plot, i) => ({ plot, i })).filter(({ plot, i }) => plot.crop && !plot.dead && i >= 9 && i < 15).sort((a, b) => a.plot.moisture - b.plot.moisture);
  const target = thirsty.length ? thirsty[0].i : 11;
  waterPlot(state, target);
  aimHandAt(game, target, 6, -6);
  settle(game, false);
  game.effects.pour = 1;
}

function springSowingScene(game) {
  const state = gardenUntilDay(startNewYear(2), 3);
  game.state = state;
  harvestRipeCrops(state, 3);
  sellBasket(state);
  for (const id of ['pea', 'pea', 'carrot', 'lettuce', 'radish']) buySeed(state, id);
  harvestRipeCrops(state, 2);
  state.tool = 'seeds';
  state.seedChoice = 'pea';
  quietly(game);
  const empty = state.plots.findIndex((plot, i) => !plot.crop && i >= 8);
  const target = empty >= 0 ? empty : 15;
  plantSeed(state, target, 'pea');
  aimHandAt(game, target, 4, -4);
  settle(game, false);
}

function summerHarvestScene(game) {
  const state = waterOnlyDay(gardenUntilDay(startNewYear(2), 12));
  game.state = state;
  state.tool = 'harvest';
  harvestRipeCrops(state, 2);
  for (const id of ['pumpkin', 'carrot', 'carrot', 'kale']) buySeed(state, id);
  quietly(game);
  const stillRipe = state.plots.findIndex((plot) => isRipe(plot));
  const target = stillRipe >= 0 ? stillRipe : 10;
  harvestCrop(state, target);
  aimHandAt(game, target, 58, 18);
  settle(game, true);
}

function harvestFairRibbonScene(game) {
  game.state = gardenUntilDay(startNewYear(2), 28);
  game.nightFade = 1;
  game.pointer = { x: 820, y: 660 };
  game.hoverPlot = -1;
  settle(game, false);
}

const PHOTO_SCENES = [autumnFairWateringScene, springSowingScene, summerHarvestScene, harvestFairRibbonScene];

export function arrangePhoto(game, photoNumber) {
  const scene = PHOTO_SCENES[photoNumber - 1];
  if (!scene) return false;
  scene(game);
  game.time = 3.3;
  game.frozen = true;
  return true;
}
