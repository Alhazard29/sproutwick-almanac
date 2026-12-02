// The side panel and toolbar: the season's calendar with its forecast, the seed inventory,
// the harvest basket with today's prices, the purse with ribbon goals, tools, energy and End Day.

import { CROPS } from './crops.js';
import { SEASONS, WEATHER_NAMES, DAYS_PER_SEASON, seasonIndexOf, dayOfSeason, isFairDay, priceToday, priceNote } from './calendar.js';
import { TOOLS, TOOL_NAMES } from './gardening.js';
import { basketValue, canPlantNow } from './market.js';
import { RIBBONS, ENERGY_PER_DAY, CAN_CAPACITY } from './year.js';
import { PANEL, TOOLBAR, CALENDAR_BOX, SEED_BOX, BASKET_BOX, PURSE_BOX, SELL_BUTTON, END_DAY_BUTTON, seedPacketRect, basketSlotRect, toolButtonRect } from './layout.js';
import { INK, drawProduceIcon } from './draw_crops.js';

const PAPER = '#fbf1d8';
const SEASON_INKS = ['#5aa34a', '#d98a1e', '#c95a1e', '#5a86b8'];
const SEASON_TINTS = ['#dcefc4', '#fbe7a8', '#f6d2a6', '#dbe7f2'];

function box(ctx, rect, fill, radius = 10, width = 2) {
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.width, rect.height, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = width;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function label(ctx, text, x, y, size, color = INK, align = 'left', weight = 'bold') {
  ctx.font = weight + ' ' + size + 'px Georgia, serif';
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

export function drawWeatherIcon(ctx, sky, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  if (sky === 'sun' || sky === 'heat') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
    ctx.fillStyle = sky === 'heat' ? '#ff8a2a' : '#ffcf3a';
    ctx.fill();
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.cos((i * Math.PI) / 4) * r * 0.8, Math.sin((i * Math.PI) / 4) * r * 0.8);
      ctx.lineTo(Math.cos((i * Math.PI) / 4) * r * 1.1, Math.sin((i * Math.PI) / 4) * r * 1.1);
      ctx.stroke();
    }
  } else {
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.2, r, r * 0.5, 0, 0, Math.PI * 2);
    ctx.ellipse(-r * 0.4, -r * 0.5, r * 0.5, r * 0.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = sky === 'rain' ? '#8fa3b8' : '#c3ced9';
    ctx.fill();
    ctx.fillStyle = sky === 'rain' ? '#3f8fd0' : '#ffffff';
    ctx.strokeStyle = '#7fa3c9';
    ctx.lineWidth = 1;
    if (sky !== 'cloud') {
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        if (sky === 'rain') ctx.ellipse(i * r * 0.5, r * 0.65, 1.8, 3.4, 0.3, 0, Math.PI * 2);
        else ctx.arc(i * r * 0.5, r * 0.65, sky === 'frost' ? 1.8 : 2.6, 0, Math.PI * 2);
        ctx.fill();
        if (sky !== 'rain') ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawSeasonCalendar(ctx, state) {
  const season = seasonIndexOf(state.day);
  box(ctx, CALENDAR_BOX, PAPER);
  const { x, y, width } = CALENDAR_BOX;
  ctx.beginPath();
  ctx.roundRect(x, y, width, 46, [10, 10, 0, 0]);
  ctx.fillStyle = SEASON_INKS[season];
  ctx.fill();
  label(ctx, SEASONS[season].name.toUpperCase(), x + 14, y + 32, 26, '#fffaf0');
  label(ctx, 'Day ' + dayOfSeason(state.day) + ' of ' + DAYS_PER_SEASON, x + width - 52, y + 22, 15, '#fffaf0', 'right');
  label(ctx, WEATHER_NAMES[state.weather[state.day]], x + width - 52, y + 39, 13, '#fffaf0', 'right', 'normal');
  ctx.beginPath();
  ctx.arc(x + width - 26, y + 23, 17, 0, Math.PI * 2);
  ctx.fillStyle = '#fffaf0';
  ctx.fill();
  drawWeatherIcon(ctx, state.weather[state.day], x + width - 26, y + 24, 11);
  for (let row = 0; row < 4; row++) {
    const rowY = y + 56 + row * 33;
    label(ctx, SEASONS[row].name.slice(0, 3), x + 10, rowY + 20, 13, SEASON_INKS[row]);
    for (let column = 0; column < DAYS_PER_SEASON; column++) {
      const day = row * DAYS_PER_SEASON + column;
      const cell = { x: x + 48 + column * 41, y: rowY, width: 38, height: 29 };
      const past = day < state.day;
      box(ctx, cell, past ? '#e6dcc6' : SEASON_TINTS[row], 5, day === state.day ? 3.4 : 1);
      if (day === state.day) {
        ctx.strokeStyle = '#d9573c';
        ctx.lineWidth = 3;
        ctx.strokeRect(cell.x + 1, cell.y + 1, cell.width - 2, cell.height - 2);
      }
      label(ctx, String(column + 1), cell.x + 4, cell.y + 12, 10, past ? '#a89a80' : INK, 'left', 'normal');
      if (past) {
        ctx.beginPath();
        ctx.moveTo(cell.x + 14, cell.y + 17);
        ctx.lineTo(cell.x + 19, cell.y + 22);
        ctx.lineTo(cell.x + 28, cell.y + 10);
        ctx.strokeStyle = '#a89a80';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      } else if (day <= state.day + 3) {
        drawWeatherIcon(ctx, state.weather[day], cell.x + 23, cell.y + 16, 8);
      } else if (isFairDay(day)) {
        drawProduceIcon(ctx, SEASONS[row].fairCrop, cell.x + 23, cell.y + 16, 20);
      }
      if (isFairDay(day)) {
        ctx.beginPath();
        ctx.moveTo(cell.x + cell.width - 11, cell.y);
        ctx.lineTo(cell.x + cell.width, cell.y);
        ctx.lineTo(cell.x + cell.width, cell.y + 11);
        ctx.closePath();
        ctx.fillStyle = '#d9573c';
        ctx.fill();
      }
    }
  }
  const now = SEASONS[season];
  const names = now.demand.map((id) => CROPS.find((crop) => crop.id === id).name).join(' + ');
  label(ctx, 'In demand x1.5:', x + 12, y + 208, 13, SEASON_INKS[season]);
  label(ctx, names, x + 124, y + 208, 13);
  const fairName = CROPS.find((crop) => crop.id === now.fairCrop).name;
  const daysToFair = DAYS_PER_SEASON - dayOfSeason(state.day);
  label(ctx, daysToFair === 0 ? 'FAIR TODAY:' : 'Fair in ' + daysToFair + 'd:', x + 12, y + 232, 13, '#d9573c');
  label(ctx, fairName + ' sells x3' + (season === 2 ? ' - then first frost!' : ''), x + 100, y + 232, 13);
}

function drawSeedInventory(ctx, state) {
  box(ctx, SEED_BOX, PAPER);
  label(ctx, 'SEEDS', SEED_BOX.x + 12, SEED_BOX.y + 26, 19);
  label(ctx, 'pick a packet - tap its price to buy', SEED_BOX.x + SEED_BOX.width - 12, SEED_BOX.y + 24, 12, '#8a6a4a', 'right', 'italic');
  CROPS.forEach((crop, i) => {
    const rect = seedPacketRect(i);
    const chosen = state.seedChoice === crop.id;
    const inSeason = canPlantNow(crop.id, state.day);
    box(ctx, rect, inSeason ? '#fffaf0' : '#e2ddd2', 7, chosen ? 4 : 1.6);
    if (chosen) {
      ctx.strokeStyle = '#e9a51e';
      ctx.lineWidth = 3;
      ctx.strokeRect(rect.x + 2, rect.y + 2, rect.width - 4, rect.height - 4);
    }
    ctx.globalAlpha = inSeason ? 1 : 0.4;
    drawProduceIcon(ctx, crop.id, rect.x + 24, rect.y + 22, 30);
    ctx.globalAlpha = 1;
    label(ctx, 'x' + state.seeds[crop.id], rect.x + rect.width - 6, rect.y + 22, 18, state.seeds[crop.id] ? INK : '#b3a48c', 'right');
    label(ctx, crop.name, rect.x + rect.width / 2, rect.y + 58, 11, INK, 'center');
    label(ctx, crop.days + ' days' + (crop.regrow ? ', regrows' : ''), rect.x + rect.width / 2, rect.y + 46, 9.5, '#8a6a4a', 'center', 'normal');
    ctx.beginPath();
    ctx.roundRect(rect.x + 3, rect.y + rect.height - 23, rect.width - 6, 20, 5);
    ctx.fillStyle = state.coins >= crop.seedCost ? '#f6d36a' : '#e2d6b8';
    ctx.fill();
    label(ctx, '+ buy ' + crop.seedCost + 'c', rect.x + rect.width / 2, rect.y + rect.height - 8, 12, INK, 'center');
  });
}

function drawHarvestBasket(ctx, state) {
  box(ctx, BASKET_BOX, PAPER);
  label(ctx, 'HARVEST BASKET', BASKET_BOX.x + 12, BASKET_BOX.y + 28, 19);
  const value = basketValue(state);
  box(ctx, SELL_BUTTON, value > 0 ? '#8fcf6a' : '#e2ddd2', 7, 1.8);
  label(ctx, value > 0 ? 'Sell +' + value + 'c' : 'Sell (M)', SELL_BUTTON.x + SELL_BUTTON.width / 2, SELL_BUTTON.y + 21, 14, INK, 'center');
  CROPS.forEach((crop, i) => {
    const rect = basketSlotRect(i);
    const count = state.basket[crop.id];
    const note = priceNote(crop.id, state.day);
    box(ctx, rect, note ? '#fff0b8' : '#fffaf0', 7, 1.4);
    ctx.globalAlpha = count ? 1 : 0.3;
    drawProduceIcon(ctx, crop.id, rect.x + 24, rect.y + 26, 34);
    ctx.globalAlpha = 1;
    label(ctx, String(count), rect.x + rect.width - 7, rect.y + 28, 22, count ? INK : '#b3a48c', 'right');
    label(ctx, priceToday(crop.id, state.day) + 'c ' + note, rect.x + rect.width / 2, rect.y + rect.height - 7, 12, note ? '#d9573c' : '#8a6a4a', 'center');
  });
}

function drawPurse(ctx, state) {
  box(ctx, PURSE_BOX, PAPER);
  const { x, y, width } = PURSE_BOX;
  ctx.beginPath();
  ctx.arc(x + 26, y + 24, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#f6c453';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  label(ctx, String(state.coins), x + 46, y + 32, 24);
  label(ctx, 'Fair score ' + state.earned, x + width - 12, y + 28, 15, INK, 'right');
  const bar = { x: x + 12, y: y + 44, width: width - 24, height: 14 };
  box(ctx, bar, '#e6dcc6', 6, 1.4);
  const top = RIBBONS[0].goal;
  ctx.beginPath();
  ctx.roundRect(bar.x, bar.y, Math.max(8, bar.width * Math.min(1, state.earned / top)), bar.height, 6);
  ctx.fillStyle = '#8fcf6a';
  ctx.fill();
  for (const ribbon of RIBBONS) {
    const rx = bar.x + (bar.width * ribbon.goal) / top;
    ctx.beginPath();
    ctx.moveTo(rx - 7, bar.y - 4);
    ctx.lineTo(rx + 1, bar.y - 4);
    ctx.lineTo(rx + 1, bar.y + 18);
    ctx.lineTo(rx - 3, bar.y + 13);
    ctx.lineTo(rx - 7, bar.y + 18);
    ctx.closePath();
    ctx.fillStyle = ribbon.color;
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
}

function drawToolGlyph(ctx, tool, x, y, state) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = INK;
  if (tool === 'seeds') {
    ctx.beginPath();
    ctx.roundRect(-13, -17, 26, 34, 4);
    ctx.fillStyle = '#fff4dc';
    ctx.fill();
    ctx.stroke();
    drawProduceIcon(ctx, state.seedChoice, 0, 2, 20);
  } else if (tool === 'water') {
    ctx.beginPath();
    ctx.roundRect(-11, -9, 24, 24, 4);
    ctx.fillStyle = '#5fb3dc';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(-24, -12);
    ctx.lineTo(-20, -16);
    ctx.lineTo(-10, -6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(14, 3, 9, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  } else if (tool === 'harvest') {
    ctx.beginPath();
    ctx.arc(0, -2, 14, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-17, -2);
    ctx.lineTo(17, -2);
    ctx.lineTo(12, 16);
    ctx.lineTo(-12, 16);
    ctx.closePath();
    ctx.fillStyle = '#d9a86a';
    ctx.fill();
    ctx.stroke();
  } else if (tool === 'compost') {
    ctx.beginPath();
    ctx.moveTo(-13, 16);
    ctx.quadraticCurveTo(-18, -8, -6, -12);
    ctx.lineTo(6, -12);
    ctx.quadraticCurveTo(18, -8, 13, 16);
    ctx.closePath();
    ctx.fillStyle = '#8a6a4a';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8fcf6a';
    ctx.beginPath();
    ctx.ellipse(0, 3, 6, 3, -0.6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.quadraticCurveTo(-8, 14, 0, 19);
    ctx.quadraticCurveTo(8, 14, 5, 0);
    ctx.closePath();
    ctx.fillStyle = '#c9d2d8';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-3, -18, 6, 19, 3);
    ctx.fillStyle = '#b4683c';
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawToolbar(ctx, state) {
  box(ctx, { x: TOOLBAR.x, y: TOOLBAR.y, width: TOOLBAR.width, height: TOOLBAR.height }, PAPER, 14, 2.4);
  TOOLS.forEach((tool, i) => {
    const rect = toolButtonRect(i);
    const active = state.tool === tool;
    box(ctx, rect, active ? '#f6d36a' : '#fffaf0', 9, active ? 3 : 1.6);
    drawToolGlyph(ctx, tool, rect.x + rect.width / 2, rect.y + 27, state);
    label(ctx, String(i + 1), rect.x + 7, rect.y + 16, 13, '#8a6a4a');
    let caption = TOOL_NAMES[tool];
    if (tool === 'water') caption += ' ' + state.canWater + '/' + CAN_CAPACITY;
    if (tool === 'compost') caption += ' x' + state.compost;
    label(ctx, caption, rect.x + rect.width / 2, rect.y + rect.height - 7, 12, INK, 'center');
  });
  const ex = TOOLBAR.x + 486;
  label(ctx, 'ENERGY', ex, TOOLBAR.y + 28, 14);
  label(ctx, state.energy + ' jobs left today', ex + 68, TOOLBAR.y + 28, 12, '#8a6a4a', 'left', 'italic');
  for (let i = 0; i < ENERGY_PER_DAY; i++) {
    ctx.beginPath();
    ctx.roundRect(ex + i * 12, TOOLBAR.y + 40, 9.5, 26, 4);
    ctx.fillStyle = i < state.energy ? '#8fcf6a' : '#e2d6b8';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  box(ctx, END_DAY_BUTTON, state.energy === 0 ? '#f08a5a' : '#f6b26a', 12, 2.4);
  label(ctx, 'END DAY', END_DAY_BUTTON.x + END_DAY_BUTTON.width / 2, END_DAY_BUTTON.y + 30, 20, INK, 'center');
  label(ctx, 'Enter - sleep till morning', END_DAY_BUTTON.x + END_DAY_BUTTON.width / 2, END_DAY_BUTTON.y + 50, 11, INK, 'center', 'normal');
}

export function drawPanelAndToolbar(ctx, state) {
  ctx.fillStyle = '#e9d7ae';
  ctx.fillRect(PANEL.x, 0, PANEL.width, PANEL.height);
  ctx.fillStyle = INK;
  ctx.fillRect(PANEL.x, 0, 3, PANEL.height);
  drawSeasonCalendar(ctx, state);
  drawSeedInventory(ctx, state);
  drawHarvestBasket(ctx, state);
  drawPurse(ctx, state);
  drawToolbar(ctx, state);
}
