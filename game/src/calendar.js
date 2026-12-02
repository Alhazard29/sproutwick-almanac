// The season's calendar: four seasons of seven days, weather forecasts, market demand and fair days.

import { pickWeighted } from './rng.js';
import { cropById } from './crops.js';

export const DAYS_PER_SEASON = 7;
export const DAYS_PER_YEAR = 28;

export const SEASONS = [
  { name: 'Spring', demand: ['lettuce', 'pea'], fairCrop: 'lettuce', dryRate: 0.07, weather: [['sun', 4], ['cloud', 3], ['rain', 3]] },
  { name: 'Summer', demand: ['tomato', 'sunflower'], fairCrop: 'sunflower', dryRate: 0.14, weather: [['sun', 4], ['heat', 3], ['cloud', 1], ['rain', 2]] },
  { name: 'Autumn', demand: ['carrot', 'pumpkin'], fairCrop: 'pumpkin', dryRate: 0.07, weather: [['sun', 3], ['cloud', 3], ['rain', 4]] },
  { name: 'Winter', demand: ['kale', 'carrot'], fairCrop: 'kale', dryRate: 0.03, weather: [['snow', 4], ['frost', 3], ['cloud', 2]] },
];

export const WEATHER_NAMES = { sun: 'Sunny', cloud: 'Cloudy', rain: 'Rain', heat: 'Heatwave', frost: 'Frost', snow: 'Snow' };

export function seasonIndexOf(day) {
  return Math.min(3, Math.floor(day / DAYS_PER_SEASON));
}

export function seasonOf(day) {
  return SEASONS[seasonIndexOf(day)];
}

export function dayOfSeason(day) {
  return (day % DAYS_PER_SEASON) + 1;
}

export function isFairDay(day) {
  return dayOfSeason(day) === DAYS_PER_SEASON;
}

// The first frost always lands on the night of the Autumn Fair, so the calendar warns you a season ahead.
export function forecastYear(random) {
  const days = [];
  for (let day = 0; day < DAYS_PER_YEAR; day++) {
    let sky = pickWeighted(random, seasonOf(day).weather);
    if (day === 0) sky = 'sun';
    if (day === 20) sky = 'frost';
    days.push(sky);
  }
  return days;
}

export function isFreezing(sky) {
  return sky === 'frost' || sky === 'snow';
}

export function nightKillsTenderCrops(day, weather) {
  return isFreezing(weather[day]) || seasonIndexOf(day) === 3;
}

// What one crop fetches at the market stall today: season demand pays x1.5, the fair crop x3 on fair day.
export function priceToday(cropId, day) {
  const season = seasonOf(day);
  const base = cropById(cropId).price;
  if (isFairDay(day) && season.fairCrop === cropId) return base * 3;
  if (season.demand.includes(cropId)) return Math.round(base * 1.5);
  return base;
}

export function priceNote(cropId, day) {
  const season = seasonOf(day);
  if (isFairDay(day) && season.fairCrop === cropId) return 'x3';
  if (season.demand.includes(cropId)) return 'x1.5';
  return '';
}
