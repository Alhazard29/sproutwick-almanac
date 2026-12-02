// Ending the day: the night waters or freezes the beds, crops grow, snails creep in, and a new morning begins.

import { cropById, isRipe } from './crops.js';
import { DAYS_PER_YEAR, DAYS_PER_SEASON, seasonIndexOf, seasonOf, nightKillsTenderCrops } from './calendar.js';
import { soilGrowthFactor, carrySoilOvernight, NIGHTS_TO_WITHER } from './soil.js';
import { ENERGY_PER_DAY } from './year.js';
import { sellBasket } from './market.js';

function growCropOvernight(plot, day, report) {
  const crop = cropById(plot.crop);
  if (plot.moisture <= 0.02) {
    plot.dryNights += 1;
    if (plot.dryNights >= NIGHTS_TO_WITHER) {
      plot.dead = true;
      report.withered += 1;
      return;
    }
  }
  if (plot.snail) {
    plot.growth = Math.max(0, plot.growth - 0.12);
    report.nibbled += 1;
    return;
  }
  if (plot.growth >= 1) return;
  const before = plot.growth;
  plot.growth = Math.min(1, plot.growth + (crop.fit[seasonIndexOf(day)] * soilGrowthFactor(plot)) / crop.days);
  if (plot.growth > before) report.grew += 1;
  if (plot.growth >= 1) report.ripened += 1;
}

function frostBitesTenderCrops(state, report) {
  for (const plot of state.plots) {
    if (!plot.crop || plot.dead || cropById(plot.crop).hardy) continue;
    plot.dead = true;
    report.frozen += 1;
  }
}

function snailsCreepIn(state, sky, report) {
  const chance = sky === 'rain' ? 0.16 : 0.05;
  for (const plot of state.plots) {
    if (!plot.crop || plot.dead || plot.snail || plot.growth < 0.1 || plot.moisture < 0.3) continue;
    if (state.random() < chance) {
      plot.snail = true;
      report.snails += 1;
    }
  }
}

// Runs the whole night and returns the morning report shown on the night card.
export function endDay(state) {
  const day = state.day;
  const sky = state.weather[day];
  const report = { day, sky, grew: 0, ripened: 0, withered: 0, frozen: 0, nibbled: 0, snails: 0, seasonTurned: false, yearOver: false, lateSale: 0 };
  for (const plot of state.plots) {
    if (plot.crop && !plot.dead) growCropOvernight(plot, day, report);
    carrySoilOvernight(plot, day, sky);
  }
  if (nightKillsTenderCrops(day, state.weather)) frostBitesTenderCrops(state, report);
  if (seasonIndexOf(day) < 3) snailsCreepIn(state, sky, report);
  state.tally.lost += report.withered + report.frozen;
  if (day + 1 >= DAYS_PER_YEAR) {
    report.yearOver = true;
    report.lateSale = sellBasket(state);
    state.events.length = 0;
    state.phase = 'fair';
  } else {
    state.day = day + 1;
    report.seasonTurned = state.day % DAYS_PER_SEASON === 0;
    report.newSeason = seasonOf(state.day).name;
    state.energy = ENERGY_PER_DAY;
    state.phase = 'night';
  }
  state.report = report;
  return report;
}

export function ripeCount(state) {
  return state.plots.filter(isRipe).length;
}
