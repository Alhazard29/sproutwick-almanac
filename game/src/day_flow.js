// The flow of a garden day: start the year, turn every action into instant feedback,
// end the day into the night card, wake to a grown garden, and close the year at the Harvest Fair.

import { CROPS } from './crops.js';
import { startNewYear } from './year.js';
import { endDay } from './night.js';
import { gardenUntilDay } from './demo_gardener.js';
import { makeEffects, burst, floatWord, flyToBasket } from './effects.js';
import { playSound } from './sounds.js';
import { plotBase, basketSlotRect, SELL_BUTTON, WELL } from './layout.js';

export function makeGame() {
  const demoGarden = gardenUntilDay(startNewYear(7), 10);
  demoGarden.phase = 'title';
  return { state: demoGarden, effects: makeEffects(), pointer: { x: 452, y: 470 }, hoverPlot: -1, time: 0, nightFade: 0, showHelp: false, frozen: false };
}

export function beginGardenYear(game, seed) {
  game.state = startNewYear(seed);
  game.state.phase = 'day';
  game.effects = makeEffects();
  game.nightFade = 0;
  playSound('morning');
}

const WORD_COLORS = { nope: '#c0392b', sell: '#2f8f3c', buy: '#8a6a1e', refill: '#1f6fa8', snail: '#b4683c', plant: '#3f8f3c' };

// Drains the events the rules produced and answers each one with particles, words and sound.
export function showFeedback(game) {
  const { state, effects } = game;
  for (const event of state.events) {
    const at = event.plotIndex >= 0 ? plotBase(event.plotIndex) : { x: game.pointer.x, y: game.pointer.y - 20 };
    playSound(event.kind);
    if (event.kind === 'plant') {
      burst(effects, at.x, at.y, '#8a5a3a', 8, 110);
      floatWord(effects, at.x, at.y - 30, event.text + ' sown', WORD_COLORS.plant);
    } else if (event.kind === 'water') {
      effects.pour = 1;
      burst(effects, at.x, at.y, '#58b8f0', 10, 130);
    } else if (event.kind === 'harvest') {
      const slot = basketSlotRect(CROPS.findIndex((crop) => crop.id === event.text));
      flyToBasket(effects, event.text, { x: at.x, y: at.y - 30 }, { x: slot.x + 24, y: slot.y + 26 });
      burst(effects, at.x, at.y - 30, '#ffd24a', 9, 140);
      floatWord(effects, at.x, at.y - 50, '+1 ' + CROPS.find((crop) => crop.id === event.text).name, '#d9573c');
    } else if (event.kind === 'compost') {
      burst(effects, at.x, at.y, '#5b3a26', 9, 90);
      floatWord(effects, at.x, at.y - 30, 'Soil enriched', '#6a4a2a');
    } else if (event.kind === 'clear') {
      burst(effects, at.x, at.y, '#a98455', 8, 120);
    } else if (event.kind === 'sell') {
      burst(effects, SELL_BUTTON.x + 60, SELL_BUTTON.y + 14, '#f6c453', 14, 170);
      floatWord(effects, SELL_BUTTON.x + 60, SELL_BUTTON.y - 6, event.text, WORD_COLORS.sell);
    } else if (event.kind === 'refill') {
      burst(effects, WELL.x + 52, WELL.y + 70, '#58b8f0', 12, 150);
      floatWord(effects, WELL.x + 52, WELL.y + 40, event.text, WORD_COLORS.refill);
    } else {
      floatWord(effects, at.x, at.y - 30, event.text, WORD_COLORS[event.kind] || '#4a3423');
    }
  }
  state.events.length = 0;
}

export function endDayAndSleep(game) {
  if (game.state.phase !== 'day') return;
  const report = endDay(game.state);
  game.nightFade = 0;
  playSound(report.yearOver ? 'ribbon' : 'night');
}

export function wakeToMorning(game) {
  if (game.state.phase !== 'night') return;
  game.state.phase = 'day';
  playSound('morning');
}

// Each frame: fade the night in, and let the plants visibly grow toward their new size in the morning.
export function advanceTime(game, dt) {
  game.time += dt;
  const { state } = game;
  if (state.phase === 'night' || state.phase === 'fair') game.nightFade = Math.min(1, game.nightFade + dt * 1.8);
  else game.nightFade = Math.max(0, game.nightFade - dt * 2.5);
  if (state.phase === 'day' || state.phase === 'title') {
    for (const plot of state.plots) plot.shown += (plot.growth - plot.shown) * Math.min(1, dt * 2.2);
  }
}
