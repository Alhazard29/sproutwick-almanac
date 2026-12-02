// Crop catalogue: every crop pays off on its own schedule and likes its own seasons.
// fit = how well it grows in [spring, summer, autumn, winter]; feed < 0 means it enriches the soil.

export const GROWTH_STAGES = ['Seed', 'Sprout', 'Leafing', 'Budding', 'Ripe'];

export const CROPS = [
  { id: 'radish', name: 'Radish', days: 2, seedCost: 2, price: 7, fit: [1, 0.7, 1, 0.5], thirst: 0.22, feed: 0.05, regrow: 0, hardy: true },
  { id: 'lettuce', name: 'Lettuce', days: 3, seedCost: 3, price: 12, fit: [1, 0.45, 1, 0], thirst: 0.34, feed: 0.08, regrow: 0, hardy: false },
  { id: 'pea', name: 'Sweet Pea', days: 4, seedCost: 4, price: 11, fit: [1, 0.6, 0.8, 0], thirst: 0.26, feed: -0.3, regrow: 2, hardy: false },
  { id: 'carrot', name: 'Carrot', days: 5, seedCost: 5, price: 26, fit: [0.9, 1, 1, 0.6], thirst: 0.2, feed: 0.1, regrow: 0, hardy: true },
  { id: 'tomato', name: 'Tomato', days: 6, seedCost: 8, price: 17, fit: [0.5, 1, 0.7, 0], thirst: 0.4, feed: 0.16, regrow: 2, hardy: false },
  { id: 'sunflower', name: 'Sunflower', days: 6, seedCost: 7, price: 40, fit: [0.6, 1, 0.7, 0], thirst: 0.2, feed: 0.12, regrow: 0, hardy: false },
  { id: 'pumpkin', name: 'Pumpkin', days: 9, seedCost: 12, price: 90, fit: [0.4, 1, 1, 0], thirst: 0.34, feed: 0.22, regrow: 0, hardy: false },
  { id: 'kale', name: 'Frost Kale', days: 4, seedCost: 5, price: 16, fit: [0.7, 0.4, 1, 1], thirst: 0.2, feed: 0.08, regrow: 2, hardy: true },
];

const cropTable = new Map(CROPS.map((crop) => [crop.id, crop]));

export function cropById(id) {
  return cropTable.get(id);
}

// 0 Seed · 1 Sprout · 2 Leafing · 3 Budding · 4 Ripe
export function growthStageOf(growth) {
  if (growth >= 1) return 4;
  if (growth >= 0.66) return 3;
  if (growth >= 0.33) return 2;
  if (growth >= 0.1) return 1;
  return 0;
}

export function isRipe(plot) {
  return Boolean(plot.crop) && !plot.dead && plot.growth >= 1;
}

export function daysUntilRipe(plot, seasonIndex) {
  const crop = cropById(plot.crop);
  const pace = crop.fit[seasonIndex];
  if (pace <= 0) return Infinity;
  return Math.max(0, Math.ceil(((1 - plot.growth) * crop.days) / pace - 1e-9));
}
