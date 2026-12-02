// Sproutwick Almanac - a gardening game of four seasons. This file boots the canvas and runs the frame loop.

import { makeGame, advanceTime } from './day_flow.js';
import { attachControls } from './controls.js';
import { updateEffects, drawEffects } from './effects.js';
import { drawGardenScene } from './draw_garden.js';
import { drawPanelAndToolbar } from './draw_panel.js';
import { drawHandWithTool, drawPointingGlove } from './draw_hand.js';
import { drawTitleCard, drawNightCard, drawHelpCard, drawHarvestFairCard } from './draw_cards.js';
import { arrangePhoto } from './photo_scenes.js';
import { VIEW, PANEL, TOOLBAR } from './layout.js';

const canvas = document.getElementById('garden-canvas');
const ctx = canvas.getContext('2d');
const game = makeGame();

function fitCanvasToWindow() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = Math.floor(VIEW.width * scale) + 'px';
  canvas.style.height = Math.floor(VIEW.height * scale) + 'px';
}

function drawFrame() {
  const { state, effects, pointer, time } = game;
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawGardenScene(ctx, state, time, state.phase === 'day' ? game.hoverPlot : -1);
  drawPanelAndToolbar(ctx, state);
  drawEffects(ctx, effects);
  if (state.phase === 'day') {
    const overBeds = pointer.x < PANEL.x && pointer.y < TOOLBAR.y;
    if (overBeds) drawHandWithTool(ctx, state, pointer, effects.pour, time);
    else drawPointingGlove(ctx, pointer);
  }
  if (state.phase === 'night') drawNightCard(ctx, state, game.nightFade, time);
  if (state.phase === 'fair') drawHarvestFairCard(ctx, state, time);
  if (state.phase === 'title') drawTitleCard(ctx, time);
  if (game.showHelp) drawHelpCard(ctx);
}

let lastTick = 0;

function runFrame(now) {
  const dt = Math.min(0.05, (now - lastTick) / 1000 || 0);
  lastTick = now;
  if (!game.frozen) {
    advanceTime(game, dt);
    updateEffects(game.effects, dt);
  }
  drawFrame();
  requestAnimationFrame(runFrame);
}

const photoNumber = Number(new URLSearchParams(window.location.search).get('photo'));
if (photoNumber) arrangePhoto(game, photoNumber);
window.sproutwick = game;
window.addEventListener('resize', fitCanvasToWindow);
fitCanvasToWindow();
attachControls(canvas, game);
requestAnimationFrame(runFrame);
