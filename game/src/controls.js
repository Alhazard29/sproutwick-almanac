// Mouse and keyboard controls. Both lead to the same gardening jobs, so the game plays fully with either.

import { CROPS } from './crops.js';
import { TOOLS, useToolOnPlot, refillCan } from './gardening.js';
import { buySeed, buyCompost, sellBasket } from './market.js';
import { PLOT_COUNT } from './year.js';
import { VIEW, PLOT, plotRect, whatIsAt } from './layout.js';
import { beginGardenYear, showFeedback, endDayAndSleep, wakeToMorning } from './day_flow.js';
import { wakeAudio } from './sounds.js';

function newSeed() {
  return (Date.now() % 100000) + 11;
}

function continueFromCard(game) {
  const phase = game.state.phase;
  if (phase === 'title' || phase === 'fair') beginGardenYear(game, newSeed());
  else if (phase === 'night' && game.nightFade > 0.6) wakeToMorning(game);
}

function chooseSeed(game, step) {
  const state = game.state;
  const at = CROPS.findIndex((crop) => crop.id === state.seedChoice);
  state.seedChoice = CROPS[(at + step + CROPS.length) % CROPS.length].id;
  state.tool = 'seeds';
}

function walkFocus(game, dx, dy) {
  const state = game.state;
  const column = (state.focus % PLOT.perBed + dx + PLOT.perBed) % PLOT.perBed;
  const beds = PLOT_COUNT / PLOT.perBed;
  const bed = (Math.floor(state.focus / PLOT.perBed) + dy + beds) % beds;
  state.focus = bed * PLOT.perBed + column;
  const rect = plotRect(state.focus);
  game.pointer = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  game.hoverPlot = state.focus;
}

export function pointerMoved(game, x, y) {
  game.pointer = { x, y };
  const target = whatIsAt(x, y);
  game.hoverPlot = target.kind === 'plot' ? target.index : -1;
  if (target.kind === 'plot') game.state.focus = target.index;
}

export function pointerPressed(game, x, y) {
  wakeAudio();
  pointerMoved(game, x, y);
  const state = game.state;
  if (game.showHelp) {
    game.showHelp = false;
    return;
  }
  if (state.phase !== 'day') {
    continueFromCard(game);
    return;
  }
  const target = whatIsAt(x, y);
  if (target.kind === 'plot') useToolOnPlot(state, target.index);
  else if (target.kind === 'tool') state.tool = TOOLS[target.index];
  else if (target.kind === 'seed') {
    state.seedChoice = CROPS[target.index].id;
    state.tool = 'seeds';
  } else if (target.kind === 'buySeed') {
    state.seedChoice = CROPS[target.index].id;
    buySeed(state, state.seedChoice);
  } else if (target.kind === 'sell') sellBasket(state);
  else if (target.kind === 'well') refillCan(state);
  else if (target.kind === 'endDay') endDayAndSleep(game);
  showFeedback(game);
}

export function keyPressed(game, key) {
  wakeAudio();
  const state = game.state;
  const k = key.length === 1 ? key.toLowerCase() : key;
  if (k === 'h') {
    game.showHelp = !game.showHelp;
    return true;
  }
  if (game.showHelp) {
    game.showHelp = false;
    return true;
  }
  if (state.phase !== 'day') {
    if (k === 'Enter' || k === ' ') continueFromCard(game);
    return k === 'Enter' || k === ' ';
  }
  if (k >= '1' && k <= '5') state.tool = TOOLS[Number(k) - 1];
  else if (k === 'q') chooseSeed(game, -1);
  else if (k === 'e') chooseSeed(game, 1);
  else if (k === 'b') buySeed(state, state.seedChoice);
  else if (k === 'c') buyCompost(state);
  else if (k === 'm') sellBasket(state);
  else if (k === 'r') refillCan(state);
  else if (k === 'ArrowLeft' || k === 'a') walkFocus(game, -1, 0);
  else if (k === 'ArrowRight' || k === 'd') walkFocus(game, 1, 0);
  else if (k === 'ArrowUp' || k === 'w') walkFocus(game, 0, -1);
  else if (k === 'ArrowDown' || k === 's') walkFocus(game, 0, 1);
  else if (k === ' ' || k === 'f') useToolOnPlot(state, state.focus);
  else if (k === 'Enter') endDayAndSleep(game);
  else return false;
  showFeedback(game);
  return true;
}

export function attachControls(canvas, game) {
  const toCanvas = (event) => {
    const bounds = canvas.getBoundingClientRect();
    return [((event.clientX - bounds.left) * VIEW.width) / bounds.width, ((event.clientY - bounds.top) * VIEW.height) / bounds.height];
  };
  canvas.addEventListener('mousemove', (event) => pointerMoved(game, ...toCanvas(event)));
  canvas.addEventListener('mousedown', (event) => {
    event.preventDefault();
    pointerPressed(game, ...toCanvas(event));
  });
  window.addEventListener('keydown', (event) => {
    if (keyPressed(game, event.key)) event.preventDefault();
  });
}
