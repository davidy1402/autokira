import { calculateTnbBill } from './tnbTariff';
import { calculateEvRoadTax } from './roadTax';
import { FUEL_PRICES } from '../data/fuelPrice';

export type PowertrainType = 'petrol' | 'hybrid' | 'ev';

export interface CatalogCar {
  id: string;
  name: string;
  shortName: string;
  brand: string;
  bodyType: 'hatch' | 'sedan' | 'suv' | 'mpv';
  seats: number;
  powertrain: PowertrainType;
  priceRm: number;
  /** Litres per 100 km for petrol/hybrid; kWh per 100 km for EV */
  consumptionPer100Km: number;
  engineCc?: number;
  motorKw?: number;
  batteryKwh?: number;
  rangeKm?: number;
  annualRoadTaxRm: number;
  annualMaintenanceRm: number;
  powertrainSummary: string;
  powertrainDetail: string;
  efficiencyDetail: string;
  safetyNote: string;
  matchSummary: string;
}

export interface MonthlyCostBreakdown {
  financingRm: number;
  energyRm: number;
  insuranceAndTaxRm: number;
  serviceAndUpkeepRm: number;
  totalMonthlyRm: number;
  yearlyTotalRm: number;
  fiveYearTotalRm: number;
  effectiveInterestRatePct: number;
  loanAmountRm: number;
}

export interface OwnershipParams {
  downPaymentRm: number;
  tenureYears: number;
  flatInterestRatePct: number;
  monthlyKm: number;
  petrolPricePerLitre: number;
  homeBaselineKwh: number;
}

export const DEFAULT_OWNERSHIP_PARAMS: OwnershipParams = {
  downPaymentRm: 10000,
  tenureYears: 9,
  flatInterestRatePct: 3.1,
  monthlyKm: 1200,
  // BUDI95 subsidised RON95: what most Malaysian first-time buyers pay. Updated weekly.
  petrolPricePerLitre: FUEL_PRICES.ron95Budi95,
  homeBaselineKwh: 501,
};

/**
 * Approximate Effective Interest Rate (EIR) from Malaysian hire-purchase flat rate.
 * Uses the standard Newton-Raphson annuity solver on monthly payments.
 */
export function estimateEirFromFlatRate(
  loanAmount: number,
  flatRatePct: number,
  tenureYears: number
): number {
  if (loanAmount <= 0 || tenureYears <= 0) return 0;
  const months = tenureYears * 12;
  const totalInterest = loanAmount * (flatRatePct / 100) * tenureYears;
  const monthlyPayment = (loanAmount + totalInterest) / months;

  let r = (flatRatePct / 100) * 1.85 / 12;
  for (let i = 0; i < 20; i++) {
    if (r <= 0) r = 0.001;
    const pow = Math.pow(1 + r, -months);
    const f = loanAmount * r / (1 - pow) - monthlyPayment;
    const df =
      loanAmount *
      ((1 - pow) - r * months * Math.pow(1 + r, -months - 1)) /
      Math.pow(1 - pow, 2);
    if (Math.abs(df) < 1e-9) break;
    const next = r - f / df;
    if (Math.abs(next - r) < 1e-7) {
      r = next;
      break;
    }
    r = next;
  }
  return Math.max(0, Math.round(r * 12 * 1000) / 10);
}

export function calculateMonthlyFinancing(
  carPriceRm: number,
  downPaymentRm: number,
  tenureYears: number,
  flatInterestRatePct: number
): { monthlyLoanRm: number; loanAmountRm: number; eirPct: number; totalInterestRm: number; totalRepayRm: number } {
  const safeDown = Math.min(Math.max(0, downPaymentRm), carPriceRm);
  const loanAmountRm = Math.max(0, carPriceRm - safeDown);
  if (loanAmountRm === 0 || tenureYears <= 0) {
    return { monthlyLoanRm: 0, loanAmountRm: 0, eirPct: 0, totalInterestRm: 0, totalRepayRm: 0 };
  }
  const totalInterestRm = Math.round(loanAmountRm * (flatInterestRatePct / 100) * tenureYears);
  const totalRepayRm = loanAmountRm + totalInterestRm;
  const monthlyLoanRm = Math.round(totalRepayRm / (tenureYears * 12));
  const eirPct = estimateEirFromFlatRate(loanAmountRm, flatInterestRatePct, tenureYears);
  return { monthlyLoanRm, loanAmountRm, eirPct, totalInterestRm, totalRepayRm };
}

export function calculateTrueMonthlyCost(
  car: CatalogCar,
  params: OwnershipParams = DEFAULT_OWNERSHIP_PARAMS
): MonthlyCostBreakdown {
  const { monthlyLoanRm, loanAmountRm, eirPct } = calculateMonthlyFinancing(
    car.priceRm,
    params.downPaymentRm,
    params.tenureYears,
    params.flatInterestRatePct
  );

  let energyRm = 0;
  if (car.powertrain === 'ev') {
    const grossKwh = (params.monthlyKm / 100) * car.consumptionPer100Km * 1.1;
    const baseBill = calculateTnbBill(params.homeBaselineKwh).totalAmount;
    const newBill = calculateTnbBill(params.homeBaselineKwh + grossKwh).totalAmount;
    energyRm = Math.round(Math.max(0, newBill - baseBill));
  } else {
    const litres = (params.monthlyKm / 100) * car.consumptionPer100Km;
    energyRm = Math.round(litres * params.petrolPricePerLitre);
  }

  // Comprehensive insurance in Malaysia ~2.6% - 3.0% of sum insured + NCD adjustment
  const estAnnualInsurance = Math.max(1200, Math.round(car.priceRm * 0.027));
  const roadTax =
    car.powertrain === 'ev' && car.motorKw
      ? calculateEvRoadTax(car.motorKw).roadTaxRm
      : car.annualRoadTaxRm;

  const insuranceAndTaxRm = Math.round((estAnnualInsurance + roadTax) / 12);
  const serviceAndUpkeepRm = Math.round(car.annualMaintenanceRm / 12);
  const totalMonthlyRm = monthlyLoanRm + energyRm + insuranceAndTaxRm + serviceAndUpkeepRm;

  return {
    financingRm: monthlyLoanRm,
    energyRm,
    insuranceAndTaxRm,
    serviceAndUpkeepRm,
    totalMonthlyRm,
    yearlyTotalRm: totalMonthlyRm * 12,
    fiveYearTotalRm: totalMonthlyRm * 60,
    effectiveInterestRatePct: eirPct,
    loanAmountRm,
  };
}

export interface FiveYearEconomicBreakdown {
  fiveYearCostRm: number;
  monthlyEquivalentRm: number;
  valueLostOnResaleRm: number;
  loanInterest5YrRm: number;
  runningCosts5YrRm: number;
  stillOwedAfter5YearsRm: number;
  payCash5YrCostRm: number;
  yearByYear: Array<{ year: number; costRm: number }>;
}

export function calculateFiveYearEconomicCost(
  car: CatalogCar,
  params: OwnershipParams,
  resaleValue5YrRm: number
): FiveYearEconomicBreakdown {
  const monthly = calculateTrueMonthlyCost(car, params);
  const financing = calculateMonthlyFinancing(
    car.priceRm,
    params.downPaymentRm,
    params.tenureYears,
    params.flatInterestRatePct
  );

  const annualRunningRm =
    (monthly.energyRm + monthly.insuranceAndTaxRm + monthly.serviceAndUpkeepRm) * 12;
  const runningCosts5YrRm = annualRunningRm * 5;
  const valueLostOnResaleRm = Math.max(0, car.priceRm - resaleValue5YrRm);

  // Reducing-balance amortization over 5 years (60 months) using EIR
  const monthlyRate = financing.eirPct / 100 / 12;
  let balance = financing.loanAmountRm;
  let loanInterest5YrRm = 0;
  const yearlyInterest: number[] = [0, 0, 0, 0, 0];

  const monthsToSimulate = Math.min(60, params.tenureYears * 12);
  for (let m = 0; m < monthsToSimulate; m++) {
    if (balance <= 0) break;
    const interest = monthlyRate > 0 ? balance * monthlyRate : 0;
    const principalPaid = Math.max(0, financing.monthlyLoanRm - interest);
    loanInterest5YrRm += interest;
    yearlyInterest[Math.floor(m / 12)] += interest;
    balance = Math.max(0, balance - principalPaid);
  }

  loanInterest5YrRm = Math.round(loanInterest5YrRm);
  const stillOwedAfter5YearsRm = Math.round(balance);
  const fiveYearCostRm = valueLostOnResaleRm + loanInterest5YrRm + runningCosts5YrRm;
  const annualDepreciation = Math.round(valueLostOnResaleRm / 5);

  const yearByYear = [1, 2, 3, 4, 5].map((year, idx) => ({
    year,
    costRm: annualDepreciation + Math.round(yearlyInterest[idx]) + annualRunningRm,
  }));

  return {
    fiveYearCostRm,
    monthlyEquivalentRm: Math.round(fiveYearCostRm / 60),
    valueLostOnResaleRm,
    loanInterest5YrRm,
    runningCosts5YrRm,
    stillOwedAfter5YearsRm,
    payCash5YrCostRm: valueLostOnResaleRm + runningCosts5YrRm,
    yearByYear,
  };
}

export function calculateMaxAffordableCarPrice(
  monthlyBudgetRm: number,
  downPaymentRm: number,
  tenureYears: number,
  flatRatePct: number = 3.1,
  estimatedRunningRm: number = 320
): { maxCarPriceRm: number; maxLoanRm: number } {
  const availableForLoan = Math.max(0, monthlyBudgetRm - estimatedRunningRm);
  const factor = 1 + (flatRatePct / 100) * tenureYears;
  const maxLoanRm = Math.round((availableForLoan * tenureYears * 12) / factor / 500) * 500;
  return {
    maxLoanRm,
    maxCarPriceRm: maxLoanRm + Math.max(0, downPaymentRm),
  };
}

export interface AffordabilityResult {
  ratioPct: number;
  status: 'comfortable' | 'tight' | 'stretch';
  statusLabel: string;
  keepEachMonthRm: number;
  yearlyCostRm: number;
  suggestedExtraDownRm: number;
}

export function evaluateAffordability(
  monthlyCarCostRm: number,
  monthlyTakeHomeRm: number
): AffordabilityResult {
  const safeIncome = Math.max(1000, monthlyTakeHomeRm);
  const ratioPct = Math.round((monthlyCarCostRm / safeIncome) * 100);
  const targetMonthly = safeIncome * 0.2;
  const excessMonthly = Math.max(0, monthlyCarCostRm - targetMonthly);
  const suggestedExtraDownRm = Math.ceil((excessMonthly / 11) * 1000 / 1000) * 1000;

  let status: AffordabilityResult['status'] = 'comfortable';
  let statusLabel = 'Comfortable fit';
  if (ratioPct > 25) {
    status = 'stretch';
    statusLabel = 'Above 25% comfort zone';
  } else if (ratioPct > 20) {
    status = 'tight';
    statusLabel = 'A little tight';
  }

  return {
    ratioPct,
    status,
    statusLabel,
    keepEachMonthRm: Math.max(0, safeIncome - monthlyCarCostRm),
    yearlyCostRm: monthlyCarCostRm * 12,
    suggestedExtraDownRm,
  };
}

export type DailyDistanceOption = 'under_30' | '30_to_60' | 'over_60';
export type PassengerOption = 'solo_couple' | 'family_kids' | 'frequent_passengers';

export function monthlyKmForDailyDistance(dailyDistance: DailyDistanceOption): number {
  return dailyDistance === 'under_30' ? 750 : dailyDistance === '30_to_60' ? 1200 : 2000;
}

export function matchCarsForFinder(
  cars: CatalogCar[],
  budgetRm: number,
  dailyDistance: DailyDistanceOption,
  passengers: PassengerOption,
  /** The buyer's own inputs. When given, results match the True monthly cost screen exactly. */
  baseParams?: OwnershipParams
): Array<{ car: CatalogCar; breakdown: MonthlyCostBreakdown; withinBudget: boolean }> {
  const params: OwnershipParams = baseParams ?? {
    ...DEFAULT_OWNERSHIP_PARAMS,
    monthlyKm: monthlyKmForDailyDistance(dailyDistance),
  };

  const scored = cars.map((car) => {
    const breakdown = calculateTrueMonthlyCost(car, params);
    const diff = breakdown.totalMonthlyRm - budgetRm;
    const withinBudget = diff <= 0;

    let penalty = Math.abs(diff);
    if (diff > 0) penalty += 250;
    if (passengers === 'family_kids' && car.bodyType === 'hatch') penalty += 300;
    if (passengers === 'frequent_passengers' && car.seats < 5) penalty += 300;
    if (dailyDistance === 'over_60' && car.powertrain === 'ev') penalty -= 120;

    return { car, breakdown, withinBudget, penalty };
  });

  scored.sort((a, b) => a.penalty - b.penalty);
  return scored.slice(0, 3).map(({ car, breakdown, withinBudget }) => ({
    car,
    breakdown,
    withinBudget,
  }));
}

/**
 * Suggests a cheaper car than the current one. Prefers the priciest car that fits the
 * monthly target; otherwise falls back to the cheapest car that still costs less.
 * Returns null when nothing in the catalogue is cheaper.
 */
export function findCheaperAlternative(
  cars: CatalogCar[],
  current: CatalogCar,
  params: OwnershipParams,
  targetMonthlyRm: number
): { car: CatalogCar; breakdown: MonthlyCostBreakdown } | null {
  const currentTotal = calculateTrueMonthlyCost(current, params).totalMonthlyRm;
  const cheaper = cars
    .filter((c) => c.id !== current.id)
    .map((car) => ({ car, breakdown: calculateTrueMonthlyCost(car, params) }))
    .filter((x) => x.breakdown.totalMonthlyRm < currentTotal);
  if (cheaper.length === 0) return null;
  const withinTarget = cheaper
    .filter((x) => x.breakdown.totalMonthlyRm <= targetMonthlyRm)
    .sort((a, b) => b.breakdown.totalMonthlyRm - a.breakdown.totalMonthlyRm);
  if (withinTarget.length > 0) return withinTarget[0];
  return cheaper.sort((a, b) => a.breakdown.totalMonthlyRm - b.breakdown.totalMonthlyRm)[0];
}
