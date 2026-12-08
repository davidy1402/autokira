import snapshot from './fuelPrice.json';

/** Weekly pump prices, refreshed at build time by scripts/updateFuelPrice.mjs. */
export const FUEL_PRICES = snapshot;

/** Which RON95 price applies to the buyer. */
export type FuelSubsidy = 'budi95' | 'none' | 'custom';

export function ron95PriceFor(subsidy: Exclude<FuelSubsidy, 'custom'>): number {
  return subsidy === 'budi95' ? FUEL_PRICES.ron95Budi95 : FUEL_PRICES.ron95;
}

/** "3 Dec 2026": date the prices took effect, for "updated" labels. */
export function formatFuelPriceDate(iso: string = FUEL_PRICES.effectiveDate): string {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d} ${months[m - 1]} ${y}`;
}
