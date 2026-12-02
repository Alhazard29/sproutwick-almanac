// Where everything sits on the 1280x800 canvas: three long raised beds, the scenery row, toolbar and side panel.

import { CROPS } from './crops.js';
import { TOOLS } from './gardening.js';

export const VIEW = { width: 1280, height: 800 };
export const PLOT = { width: 100, height: 92, perBed: 8, left: 54, bedTops: [236, 392, 548] };
export const PANEL = { x: 908, y: 0, width: 372, height: 800 };
export const TOOLBAR = { x: 22, y: 706, width: 866, height: 84 };
export const WELL = { x: 26, y: 96, width: 104, height: 112 };
export const STALL = { x: 716, y: 70, width: 168, height: 138 };

export function plotRect(plotIndex) {
  const bed = Math.floor(plotIndex / PLOT.perBed);
  const column = plotIndex % PLOT.perBed;
  return { x: PLOT.left + column * PLOT.width, y: PLOT.bedTops[bed], width: PLOT.width, height: PLOT.height };
}

export function plotBase(plotIndex) {
  const rect = plotRect(plotIndex);
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height - 20 };
}

export function toolButtonRect(toolIndex) {
  return { x: TOOLBAR.x + 12 + toolIndex * 92, y: TOOLBAR.y + 8, width: 84, height: 68 };
}

export const END_DAY_BUTTON = { x: TOOLBAR.x + TOOLBAR.width - 178, y: TOOLBAR.y + 10, width: 166, height: 64 };
export const CALENDAR_BOX = { x: PANEL.x + 14, y: 12, width: PANEL.width - 28, height: 250 };
export const SEED_BOX = { x: PANEL.x + 14, y: 272, width: PANEL.width - 28, height: 232 };
export const BASKET_BOX = { x: PANEL.x + 14, y: 514, width: PANEL.width - 28, height: 196 };
export const PURSE_BOX = { x: PANEL.x + 14, y: 720, width: PANEL.width - 28, height: 68 };
export const SELL_BUTTON = { x: BASKET_BOX.x + BASKET_BOX.width - 132, y: BASKET_BOX.y + 8, width: 122, height: 30 };

export function seedPacketRect(cropIndex) {
  const column = cropIndex % 4;
  const row = Math.floor(cropIndex / 4);
  return { x: SEED_BOX.x + 10 + column * 82, y: SEED_BOX.y + 40 + row * 94, width: 76, height: 88 };
}

export function basketSlotRect(cropIndex) {
  const column = cropIndex % 4;
  const row = Math.floor(cropIndex / 4);
  return { x: BASKET_BOX.x + 10 + column * 82, y: BASKET_BOX.y + 46 + row * 72, width: 76, height: 66 };
}

function inside(rect, x, y) {
  return x >= rect.x && x < rect.x + rect.width && y >= rect.y && y < rect.y + rect.height;
}

// Names what the pointer is over, so mouse and keyboard share one path into the game.
export function whatIsAt(x, y) {
  for (let i = 0; i < PLOT.perBed * PLOT.bedTops.length; i++) {
    if (inside(plotRect(i), x, y)) return { kind: 'plot', index: i };
  }
  for (let i = 0; i < TOOLS.length; i++) {
    if (inside(toolButtonRect(i), x, y)) return { kind: 'tool', index: i };
  }
  if (inside(END_DAY_BUTTON, x, y)) return { kind: 'endDay' };
  if (inside(SELL_BUTTON, x, y) || inside(STALL, x, y)) return { kind: 'sell' };
  if (inside(WELL, x, y)) return { kind: 'well' };
  for (let i = 0; i < CROPS.length; i++) {
    const packet = seedPacketRect(i);
    if (inside(packet, x, y)) return { kind: y > packet.y + packet.height - 24 ? 'buySeed' : 'seed', index: i };
  }
  return { kind: x >= PANEL.x ? 'panel' : 'garden' };
}
