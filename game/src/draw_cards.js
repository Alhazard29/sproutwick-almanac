// Full-screen cards: the title, the night report that ends each day, the how-to-play sheet,
// and the Harvest Fair that closes the year with a ribbon.

import { SEASONS, WEATHER_NAMES, seasonIndexOf, dayOfSeason } from './calendar.js';
import { CROPS } from './crops.js';
import { RIBBONS, ribbonFor } from './year.js';
import { VIEW, PANEL } from './layout.js';
import { INK, drawProduceIcon } from './draw_crops.js';
import { drawWeatherIcon } from './draw_panel.js';

function card(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(40,24,12,0.25)';
  ctx.beginPath();
  ctx.roundRect(x + 6, y + 8, w, h, 18);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fillStyle = '#fbf1d8';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function line(ctx, text, x, y, size, color = INK, align = 'center', weight = 'bold') {
  ctx.font = weight + ' ' + size + 'px Georgia, serif';
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function cropName(id) {
  return CROPS.find((crop) => crop.id === id).name;
}

export function drawTitleCard(ctx, time) {
  ctx.fillStyle = 'rgba(46,60,38,0.38)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const x = 250;
  const y = 150;
  card(ctx, x, y, 780, 470);
  line(ctx, 'SPROUTWICK ALMANAC', x + 390, y + 86, 58, '#3f8f3c');
  line(ctx, 'one garden - four seasons - twenty-eight days', x + 390, y + 124, 21, INK, 'center', 'italic');
  CROPS.forEach((crop, i) => drawProduceIcon(ctx, crop.id, x + 110 + i * 80, y + 182 + Math.sin(time * 2 + i) * 4, 52));
  const rules = [
    'Sow seeds, water with the can, and harvest into your basket.',
    'Soil keeps its water and richness overnight - peas feed it, pumpkins drain it.',
    'Read the calendar: each season wants different crops, and Fair day pays x3.',
    'Frost ends the tender crops. Earn ' + RIBBONS[0].goal + ' coins by winter for the Gold Ribbon.',
  ];
  rules.forEach((text, i) => line(ctx, text, x + 390, y + 262 + i * 30, 18, INK, 'center', 'normal'));
  line(ctx, 'Mouse: click beds, tools, packets   Keys: 1-5 tools, Q/E seeds, arrows + Space, Enter ends the day', x + 390, y + 394, 14, '#8a6a4a', 'center', 'normal');
  ctx.globalAlpha = 0.65 + Math.sin(time * 4) * 0.35;
  line(ctx, 'Click or press Enter to start the year', x + 390, y + 440, 26, '#d9573c');
  ctx.globalAlpha = 1;
}

export function drawNightCard(ctx, state, fade, time) {
  ctx.fillStyle = 'rgba(22,30,66,' + 0.72 * fade + ')';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  if (fade < 0.6) return;
  ctx.fillStyle = '#fff6c8';
  for (let i = 0; i < 40; i++) {
    const twinkle = 1.2 + Math.sin(time * 3 + i) * 0.8;
    ctx.fillRect((i * 211) % VIEW.width, (i * 97) % 240, twinkle, twinkle);
  }
  ctx.beginPath();
  ctx.arc(170, 110, 44, 0, Math.PI * 2);
  ctx.fillStyle = '#fff3b0';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(190, 98, 38, 0, Math.PI * 2);
  ctx.fillStyle = 'rgb(38,45,84)';
  ctx.fill();
  const report = state.report;
  const x = 330;
  const y = 170;
  card(ctx, x, y, 620, 440);
  const endedSeason = SEASONS[seasonIndexOf(report.day)].name;
  line(ctx, 'Night falls on ' + endedSeason + ', day ' + dayOfSeason(report.day), x + 310, y + 56, 30);
  const lines = [];
  if (report.sky === 'rain') lines.push(['Rain soaked every bed.', '#2f86b8']);
  if (report.sky === 'snow') lines.push(['Snow settled on the beds.', '#5a86b8']);
  if (report.sky === 'heat') lines.push(['The heatwave baked the soil dry.', '#d9742a']);
  lines.push([report.grew + ' crops grew overnight.', '#3f8f3c']);
  if (report.ripened) lines.push([report.ripened + ' crops are ripe for harvest!', '#d9573c']);
  if (report.nibbled) lines.push([report.nibbled + ' crops were nibbled by snails.', '#b4683c']);
  if (report.snails) lines.push([report.snails + ' new snails crept in - pick them off.', '#b4683c']);
  if (report.withered) lines.push([report.withered + ' crops withered from thirst.', '#8c6a43']);
  if (report.frozen) lines.push([report.frozen + ' tender crops were lost to frost.', '#5a86b8']);
  lines.forEach(([text, color], i) => line(ctx, text, x + 310, y + 104 + i * 32, 20, color, 'center', 'normal'));
  const morning = SEASONS[seasonIndexOf(state.day)];
  ctx.fillStyle = '#f3e3b8';
  ctx.beginPath();
  ctx.roundRect(x + 30, y + 312, 560, 72, 12);
  ctx.fill();
  drawWeatherIcon(ctx, state.weather[state.day], x + 70, y + 348, 20);
  line(ctx, 'Morning: ' + morning.name + ' day ' + dayOfSeason(state.day) + ' - ' + WEATHER_NAMES[state.weather[state.day]], x + 104, y + 342, 20, INK, 'left');
  const news = report.seasonTurned
    ? 'A new season! In demand: ' + morning.demand.map(cropName).join(' + ') + '. Fair crop: ' + cropName(morning.fairCrop) + '.'
    : 'Soil moisture and richness carried over to today.';
  line(ctx, news, x + 104, y + 368, 14, '#8a6a4a', 'left', 'normal');
  line(ctx, 'Click or press Enter for morning', x + 310, y + 418, 20, '#d9573c');
}

export function drawHelpCard(ctx) {
  ctx.fillStyle = 'rgba(46,60,38,0.5)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  card(ctx, 260, 120, 760, 540);
  line(ctx, 'How to garden', 640, 176, 34, '#3f8f3c');
  const rows = [
    ['1 Sow', 'plant the chosen seed packet in an empty bed'],
    ['2 Water', 'pour the can on a bed; refill at the well (R)'],
    ['3 Harvest', 'pick ripe, sparkling crops into the basket'],
    ['4 Compost', 'enrich tired soil; five harvests make one scoop'],
    ['5 Trowel', 'dig out withered plants or change your mind'],
    ['Q / E', 'choose a seed packet; B buys one more of it'],
    ['M', 'sell the whole basket at today\'s prices'],
    ['Arrows + Space', 'walk the beds and use the tool by keyboard'],
    ['Enter', 'end the day: crops grow while you sleep'],
    ['Blue / gold bars', 'each bed\'s water and richness, kept overnight'],
  ];
  rows.forEach(([key, text], i) => {
    line(ctx, key, 430, 226 + i * 38, 19, '#d9573c', 'right');
    line(ctx, text, 452, 226 + i * 38, 18, INK, 'left', 'normal');
  });
  line(ctx, 'Press H or click to close', 640, 636, 18, '#8a6a4a');
}

function drawRibbon(ctx, x, y, color, time) {
  ctx.save();
  ctx.translate(x, y);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 6, 30);
    ctx.lineTo(side * 40, 130);
    ctx.lineTo(side * 18, 116);
    ctx.lineTo(side * 4, 138);
    ctx.lineTo(side * -8, 40);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  ctx.rotate(Math.sin(time * 1.5) * 0.05);
  ctx.beginPath();
  for (let i = 0; i < 32; i++) {
    const r = i % 2 ? 58 : 66;
    ctx.lineTo(Math.cos((i * Math.PI) / 16) * r, Math.sin((i * Math.PI) / 16) * r);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.fillStyle = '#fff8e6';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawHarvestFairCard(ctx, state, time) {
  ctx.fillStyle = 'rgba(40,52,80,0.3)';
  ctx.fillRect(0, 0, PANEL.x, VIEW.height);
  const ribbon = ribbonFor(state.earned);
  const x = 144;
  const y = 196;
  card(ctx, x, y, 620, 420);
  line(ctx, 'THE HARVEST FAIR', x + 310, y + 58, 38, '#d9573c');
  line(ctx, 'Your garden year is over', x + 310, y + 88, 18, INK, 'center', 'italic');
  drawRibbon(ctx, x + 130, y + 180, ribbon ? ribbon.color : '#cdbfa6', time);
  if (ribbon) drawProduceIcon(ctx, 'pumpkin', x + 130, y + 180, 52);
  line(ctx, ribbon ? ribbon.name + '!' : 'No ribbon this year', x + 400, y + 150, 32, ribbon ? '#3f8f3c' : '#8c6a43');
  line(ctx, 'Fair score: ' + state.earned + ' coins', x + 400, y + 190, 24);
  const tally = state.tally;
  line(ctx, tally.planted + ' seeds sown - ' + tally.harvested + ' crops harvested', x + 400, y + 228, 17, INK, 'center', 'normal');
  line(ctx, tally.watered + ' beds watered - ' + tally.snails + ' snails moved - ' + tally.lost + ' crops lost', x + 400, y + 254, 17, INK, 'center', 'normal');
  RIBBONS.slice().reverse().forEach((goal, i) => {
    const won = state.earned >= goal.goal;
    line(ctx, (won ? '[x] ' : '[ ] ') + goal.name + ' ' + goal.goal, x + 290 + i * 0 , y + 292 + i * 24, 16, won ? '#3f8f3c' : '#a89a80', 'left');
  });
  line(ctx, 'Press Enter or click to plant a new year', x + 310, y + 392, 22, '#d9573c');
}
