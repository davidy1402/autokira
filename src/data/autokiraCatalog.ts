import { CatalogCar } from '../utils/ownershipMath';
import { PRESETS } from './presets';
import { ICE_PRESETS } from './icePresets';
import { calculateEvRoadTax } from '../utils/roadTax';

export const AUTOKIRA_CARS: CatalogCar[] = [
  {
    id: 'city-sedan-15',
    name: 'Honda City 1.5 V',
    shortName: 'City 1.5',
    brand: 'Honda',
    bodyType: 'sedan',
    seats: 5,
    powertrain: 'petrol',
    priceRm: 92000,
    consumptionPer100Km: 6.5,
    engineCc: 1498,
    annualRoadTaxRm: 90,
    annualMaintenanceRm: 960,
    powertrainSummary: '1.5L petrol engine',
    powertrainDetail: 'Enough power for city and highway. Simple and affordable to service.',
    efficiencyDetail: 'About 6.5 L per 100 km',
    safetyNote: 'Ask which airbags and driver aids come standard on this exact variant.',
    matchSummary: 'Low running cost and easy to park for daily commutes.',
  },
  {
    id: 'urban-hatch-12',
    name: 'Perodua Myvi 1.5 AV',
    shortName: 'Myvi 1.5',
    brand: 'Perodua',
    bodyType: 'hatch',
    seats: 5,
    powertrain: 'petrol',
    priceRm: 60000,
    consumptionPer100Km: 4.7,
    engineCc: 1496,
    annualRoadTaxRm: 90,
    annualMaintenanceRm: 840,
    powertrainSummary: '1.5L Dual VVT-i petrol',
    powertrainDetail: 'Light, reliable, and widely serviced across Malaysia.',
    efficiencyDetail: 'About 4.7 L per 100 km',
    safetyNote: 'ASA 3.0 active safety suite is standard on higher trims.',
    matchSummary: 'Cheapest to own. Smaller boot for long family trips.',
  },
  {
    id: 'family-suv-15t',
    name: 'Proton X50 1.5T Flagship',
    shortName: 'X50 1.5T',
    brand: 'Proton',
    bodyType: 'suv',
    seats: 5,
    powertrain: 'petrol',
    priceRm: 113000,
    consumptionPer100Km: 7.4,
    engineCc: 1477,
    annualRoadTaxRm: 90,
    annualMaintenanceRm: 1200,
    powertrainSummary: '1.5L turbo petrol engine',
    powertrainDetail: 'Stronger highway overtaking power with higher fuel and tyre upkeep.',
    efficiencyDetail: 'About 7.4 L per 100 km',
    safetyNote: 'Check ADAS level and 360 camera availability on the variant you choose.',
    matchSummary: 'More cabin space and height, with higher monthly running cost.',
  },
  {
    id: 'emas7-prime',
    name: 'Proton e.MAS 7 Prime',
    shortName: 'e.MAS 7',
    brand: 'Proton',
    bodyType: 'suv',
    seats: 5,
    powertrain: 'ev',
    priceRm: 109800,
    consumptionPer100Km: 14.5,
    motorKw: 160,
    batteryKwh: 49.5,
    rangeKm: 345,
    annualRoadTaxRm: 160,
    annualMaintenanceRm: 480,
    powertrainSummary: '160 kW electric motor',
    powertrainDetail: 'Smooth single-speed drive with minimal scheduled servicing.',
    efficiencyDetail: 'About 14.5 kWh per 100 km (TNB tiered home charging)',
    safetyNote: 'Confirm home wallbox installation rules if you live in a condo.',
    matchSummary: 'Lowest energy cost if you charge at home on TNB domestic rates.',
  },
  {
    id: 'byd-dolphin',
    name: 'BYD Dolphin Dynamic',
    shortName: 'Dolphin',
    brand: 'BYD',
    bodyType: 'hatch',
    seats: 5,
    powertrain: 'ev',
    priceRm: 100530,
    consumptionPer100Km: 13.8,
    motorKw: 70,
    batteryKwh: 44.9,
    rangeKm: 340,
    annualRoadTaxRm: 40,
    annualMaintenanceRm: 450,
    powertrainSummary: '70 kW electric motor',
    powertrainDetail: 'Compact city EV with low 2026 JPJ road tax and easy parking.',
    efficiencyDetail: 'About 13.8 kWh per 100 km',
    safetyNote: 'Check battery warranty years and mileage limits in the booking sheet.',
    matchSummary: 'City-friendly EV with very low monthly energy and road tax.',
  },
  {
    id: 'perodua-alza',
    name: 'Perodua Alza 1.5 AV',
    shortName: 'Alza 1.5',
    brand: 'Perodua',
    bodyType: 'mpv',
    seats: 7,
    powertrain: 'petrol',
    priceRm: 75500,
    consumptionPer100Km: 4.55,
    engineCc: 1496,
    annualRoadTaxRm: 90,
    annualMaintenanceRm: 1080,
    powertrainSummary: '1.5L D-CVT 7-seater MPV',
    powertrainDetail: 'Practical 3-row seating with surprisingly low fuel use in town.',
    efficiencyDetail: 'About 4.55 L per 100 km',
    safetyNote: 'Verify 6 airbags and EPB features on X, H, and AV variants.',
    matchSummary: 'Best value 7-seater if family and parents ride with you often.',
  },
];

const evCatalogCars: CatalogCar[] = PRESETS.map((p) => ({
  id: `ev-${p.id}`,
  name: p.name,
  shortName: p.name.replace(`${p.brand} `, '').slice(0, 18),
  brand: p.brand,
  bodyType: p.tag?.toLowerCase().includes('suv') ? 'suv' : 'sedan',
  seats: 5,
  powertrain: 'ev',
  priceRm: p.price,
  consumptionPer100Km: p.consumption,
  motorKw: p.motorKw,
  batteryKwh: p.batteryKwh,
  rangeKm: p.range,
  annualRoadTaxRm: calculateEvRoadTax(p.motorKw).roadTaxRm,
  annualMaintenanceRm: 480,
  powertrainSummary: `${p.motorKw} kW electric motor`,
  powertrainDetail: `${p.batteryKwh} kWh battery, ${p.range} km WLTP range.`,
  efficiencyDetail: `About ${p.consumption} kWh per 100 km (TNB tiered home charging)`,
  safetyNote: p.sourceLabel || 'Check warranty and home wallbox requirements.',
  matchSummary: p.tag || 'Electric vehicle with low running and servicing cost.',
}));

const iceCatalogCars: CatalogCar[] = ICE_PRESETS.map((p) => ({
  id: `ice-${p.id}`,
  name: p.name,
  shortName: p.name.replace(`${p.brand} `, '').slice(0, 18),
  brand: p.brand,
  bodyType: p.tag?.toLowerCase().includes('mpv')
    ? 'mpv'
    : p.tag?.toLowerCase().includes('suv')
    ? 'suv'
    : p.tag?.toLowerCase().includes('hatch')
    ? 'hatch'
    : 'sedan',
  seats: p.tag?.toLowerCase().includes('7-seater') ? 7 : 5,
  powertrain: p.fuelType === 'hybrid' ? 'hybrid' : 'petrol',
  priceRm: p.priceRm,
  consumptionPer100Km: p.consumptionLPer100Km,
  engineCc: p.engineCc,
  annualRoadTaxRm: p.annualRoadTaxRm,
  annualMaintenanceRm: p.annualMaintenanceEstRm,
  powertrainSummary: `${(p.engineCc / 1000).toFixed(1)}L ${p.fuelType ?? 'petrol'}`,
  powertrainDetail: p.sourceLabel || 'Malaysian specification vehicle.',
  efficiencyDetail: `About ${p.consumptionLPer100Km} L per 100 km`,
  safetyNote: 'Verify variant safety equipment and official OTR price before booking.',
  matchSummary: p.tag || 'Popular Malaysian model.',
}));

const seenNames = new Set(AUTOKIRA_CARS.map((c) => c.name.toLowerCase()));
export const ALL_CATALOG_CARS: CatalogCar[] = [
  ...AUTOKIRA_CARS,
  ...evCatalogCars.filter((c) => !seenNames.has(c.name.toLowerCase())),
  ...iceCatalogCars.filter((c) => !seenNames.has(c.name.toLowerCase())),
];

export function findCatalogCar(id: string): CatalogCar {
  return ALL_CATALOG_CARS.find((c) => c.id === id) ?? AUTOKIRA_CARS[0];
}

export interface ChecklistSection {
  id: string;
  title: string;
  items: { id: string; label: string }[];
}

export const DEALER_CHECKLIST_SECTIONS: ChecklistSection[] = [
  {
    id: 'salesperson',
    title: 'ASK THE SALESPERSON',
    items: [
      { id: 'chk-otr', label: 'Get the on-the-road price in writing' },
      { id: 'chk-eir', label: 'Ask for the loan EIR, not just the flat rate' },
    ],
  },
  {
    id: 'test-drive',
    title: 'TEST DRIVE',
    items: [
      { id: 'chk-highway', label: 'Drive in traffic and on a highway' },
      { id: 'chk-boot', label: 'Check boot space and rear seats' },
    ],
  },
  {
    id: 'paperwork',
    title: 'PAPERWORK',
    items: [
      { id: 'chk-addons', label: 'Read every add-on before you sign' },
      { id: 'chk-copy', label: 'Keep a copy of all signed forms' },
    ],
  },
];

export interface QuoteLineItem {
  id: string;
  title: string;
  note: string;
  amountRm: number;
  status: 'ok' | 'check' | 'optional';
}

export const DEFAULT_QUOTE_ITEMS: QuoteLineItem[] = [
  {
    id: 'q-price',
    title: 'Car price',
    note: 'Matches the advertised price',
    amountRm: 92000,
    status: 'ok',
  },
  {
    id: 'q-insurance',
    title: 'Insurance',
    note: 'Compare with another insurer',
    amountRm: 2900,
    status: 'check',
  },
  {
    id: 'q-processing',
    title: 'Processing fee',
    note: 'Ask what this covers',
    amountRm: 800,
    status: 'check',
  },
  {
    id: 'q-warranty',
    title: 'Extended warranty',
    note: 'Optional, you can decline',
    amountRm: 2500,
    status: 'optional',
  },
  {
    id: 'q-paint',
    title: 'Paint protection',
    note: 'Optional add-on',
    amountRm: 1500,
    status: 'optional',
  },
];

export interface SalesClient {
  id: string;
  initials: string;
  name: string;
  carIds: string[];
  monthlyBudgetRm: number;
  note: string;
}

export const DEFAULT_SALES_CLIENTS: SalesClient[] = [
  {
    id: 'client-nur',
    initials: 'NA',
    name: 'Nur Aisyah',
    carIds: ['city-sedan-15', 'urban-hatch-12'],
    monthlyBudgetRm: 1200,
    note: 'Last contact 2 days ago.',
  },
  {
    id: 'client-daniel',
    initials: 'DL',
    name: 'Daniel Lee',
    carIds: ['family-suv-15t'],
    monthlyBudgetRm: 1500,
    note: 'Waiting for loan approval.',
  },
  {
    id: 'client-priya',
    initials: 'PN',
    name: 'Priya Nair',
    carIds: ['urban-hatch-12'],
    monthlyBudgetRm: 1000,
    note: 'First visit today.',
  },
];
