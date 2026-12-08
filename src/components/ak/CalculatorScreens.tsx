import { useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronRight, Info, Minus, Plus, Sparkles } from 'lucide-react';
import { ALL_CATALOG_CARS, findCatalogCar } from '../../data/autokiraCatalog';
import { useAutokiraStore, useOwnershipParams } from '../../stores/autokira.store';
import {
  calculateFiveYearEconomicCost,
  calculateMaxAffordableCarPrice,
  calculateTrueMonthlyCost,
  evaluateAffordability,
  findCheaperAlternative,
} from '../../utils/ownershipMath';
import { AkBadge, AkTnbBillSlider, AkTopBar, formatRm } from './AkPrimitives';
import { FUEL_PRICES, formatFuelPriceDate } from '../../data/fuelPrice';

export function WhatCanIAffordScreen() {
  const {
    finderBudgetRm,
    setFinderBudgetRm,
    downPaymentRm,
    setDownPaymentRm,
    tenureYears,
    setTenureYears,
    flatInterestRatePct,
    navigate,
  } = useAutokiraStore();

  const { maxCarPriceRm, maxLoanRm } = calculateMaxAffordableCarPrice(
    finderBudgetRm,
    downPaymentRm,
    tenureYears,
    flatInterestRatePct
  );

  return (
    <div className="space-y-4">
      <AkTopBar kicker="BUDGET FIRST" showBack />

      <main className="space-y-4 px-5">
        <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
          How much car can I afford?
        </h1>

        <section className="space-y-4 rounded-[24px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
              <span>Monthly budget (all costs)</span>
              <span className="tabular-nums text-sm font-bold text-[var(--text-primary)]">
                {formatRm(finderBudgetRm)}
              </span>
            </div>
            <input
              type="range"
              min={600}
              max={3500}
              step={50}
              value={finderBudgetRm}
              aria-label="Monthly budget"
              onChange={(e) => setFinderBudgetRm(Number(e.target.value))}
              className="ak-slider"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
              <span>Down payment</span>
              <span className="tabular-nums text-sm font-bold text-[var(--text-primary)]">
                {formatRm(downPaymentRm)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={50000}
              step={1000}
              value={downPaymentRm}
              aria-label="Down payment"
              onChange={(e) => setDownPaymentRm(Number(e.target.value))}
              className="ak-slider"
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-[var(--text-secondary)]">Loan tenure</div>
            <div className="grid grid-cols-3 gap-2">
              {[5, 7, 9].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setTenureYears(yr)}
                  className={`min-h-[40px] rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    tenureYears === yr
                      ? 'bg-[var(--bg-inverse)] text-[var(--text-inverse)]'
                      : 'bg-[var(--bg-soft)] text-[var(--text-primary)]'
                  }`}
                >
                  {yr} years
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-[24px] bg-[var(--bg-inverse)] p-5 text-[var(--text-inverse)] space-y-2">
          <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--bg-accent)]">
            YOU CAN LOOK AT CARS UP TO
          </div>
          <div className="tabular-nums text-[36px] font-extrabold leading-none">
            {formatRm(maxCarPriceRm)}
          </div>
          <p className="text-xs leading-5 text-white/80">
            Loan about {formatRm(maxLoanRm)} plus {formatRm(downPaymentRm)} down payment. Sample
            estimate at {flatInterestRatePct}% flat rate, rates vary by bank.
          </p>
        </section>

        <div className="flex items-start gap-3 rounded-[20px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4">
          <Info size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-[var(--brand-green)]" />
          <div className="space-y-0.5">
            <div className="text-sm font-bold text-[var(--text-primary)]">
              About the {flatInterestRatePct}% rate
            </div>
            <p className="text-xs leading-5 text-[var(--text-secondary)]">
              Car loans in Malaysia are quoted as a flat rate. When you talk to a bank, also ask for
              the EIR: the real yearly interest. That is the number to compare between banks.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('matches')}
          className="flex w-full min-h-[52px] items-center justify-center gap-2 rounded-full bg-[var(--bg-inverse)] px-6 text-sm font-bold text-[var(--text-inverse)] cursor-pointer"
        >
          <span>See matching cars</span>
          <ArrowRight size={18} strokeWidth={2} />
        </button>
      </main>
    </div>
  );
}

export function TrueMonthlyCostScreen() {
  const {
    selectedCarId,
    selectCar,
    downPaymentRm,
    setDownPaymentRm,
    tenureYears,
    setTenureYears,
    flatInterestRatePct,
    setFlatInterestRatePct,
    monthlyKm,
    setMonthlyKm,
    homeBaselineKwh,
    setHomeBaselineKwh,
    resaleValue5YrRm,
    navigate,
  } = useAutokiraStore();
  const params = useOwnershipParams();
  const [showEirHelp, setShowEirHelp] = useState(false);

  const car = findCatalogCar(selectedCarId);
  const breakdown = calculateTrueMonthlyCost(car, params);
  // Same figure as the 5-year cost screen, so the app never shows two "5-year" totals.
  const econ = calculateFiveYearEconomicCost(car, params, resaleValue5YrRm);
  const downPaymentMax = Math.min(
    car.priceRm,
    Math.max(Math.round(car.priceRm * 0.5), downPaymentRm)
  );
  const stepRate = (delta: number) =>
    setFlatInterestRatePct(Math.min(8, Math.max(1, Math.round((flatInterestRatePct + delta) * 10) / 10)));

  const rows = [
    { label: 'Financing', value: breakdown.financingRm },
    {
      label:
        car.powertrain === 'ev'
          ? 'Home TNB charging'
          : `Fuel at RM ${params.petrolPricePerLitre.toFixed(2)}/L`,
      value: breakdown.energyRm,
    },
    { label: 'Insurance and road tax', value: breakdown.insuranceAndTaxRm },
    { label: 'Service and upkeep', value: breakdown.serviceAndUpkeepRm },
  ];

  return (
    <div className="space-y-4">
      <AkTopBar kicker="CALCULATE" showBack />

      <main className="space-y-4 px-5">
        <div className="space-y-2">
          <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
            Your true monthly cost
          </h1>
          <select
            aria-label="Choose vehicle"
            value={car.id}
            onChange={(e) => selectCar(e.target.value)}
            className="w-full min-h-[44px] rounded-[16px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm font-semibold text-[var(--text-primary)]"
          >
            {ALL_CATALOG_CARS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({formatRm(c.priceRm)})
              </option>
            ))}
          </select>
        </div>

        <section className="rounded-[24px] bg-[var(--bg-inverse)] p-5 text-[var(--text-inverse)] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--bg-accent)]">
              PER MONTH
            </span>
            <button
              type="button"
              onClick={() => setShowEirHelp((v) => !v)}
              aria-expanded={showEirHelp}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-full bg-white/10 px-3 text-xs font-semibold text-white/90 tabular-nums cursor-pointer"
            >
              <span>Real interest {breakdown.effectiveInterestRatePct}% a year</span>
              <Info size={13} strokeWidth={2} />
            </button>
          </div>
          <div className="tabular-nums text-[38px] font-extrabold leading-none">
            {formatRm(breakdown.totalMonthlyRm)}
          </div>
          {showEirHelp && (
            <p className="rounded-[14px] bg-white/10 px-3 py-2.5 text-xs leading-5 text-white/90">
              The bank quotes {flatInterestRatePct}% flat, but that charges interest on the full loan
              every year. The real yearly rate (EIR) is about {breakdown.effectiveInterestRatePct}%.
              Compare EIR between banks.
            </p>
          )}
          <button
            type="button"
            onClick={() => navigate('five-year-cost')}
            className="flex w-full items-center justify-between gap-2 pt-1 text-left text-sm font-medium text-white/85 tabular-nums cursor-pointer"
          >
            <span>
              About {formatRm(econ.fiveYearCostRm)} to own it for 5 years, incl. value lost when you
              sell
            </span>
            <ChevronRight size={16} strokeWidth={2} className="shrink-0" />
          </button>
        </section>

        <div className="space-y-4 md:grid md:grid-cols-2 md:items-start md:gap-4 md:space-y-0">
        <section className="rounded-[24px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--stroke-subtle)]">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between px-5 py-3.5">
              <span className="text-sm font-medium text-[var(--text-secondary)]">{row.label}</span>
              <span className="tabular-nums text-sm font-bold text-[var(--text-primary)]">
                {formatRm(row.value)}
              </span>
            </div>
          ))}
        </section>

        <section className="space-y-3 rounded-[24px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-[var(--text-secondary)]">
              <span>Down payment</span>
              <span className="tabular-nums font-bold text-[var(--text-primary)]">
                {formatRm(downPaymentRm)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={downPaymentMax}
              step={1000}
              value={Math.min(downPaymentRm, downPaymentMax)}
              aria-label="Down payment"
              onChange={(e) => setDownPaymentRm(Number(e.target.value))}
              className="ak-slider"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-[var(--text-secondary)]">
              <span>Monthly driving</span>
              <span className="tabular-nums font-bold text-[var(--text-primary)]">
                {monthlyKm.toLocaleString()} km
              </span>
            </div>
            <input
              type="range"
              min={400}
              max={3000}
              step={100}
              value={monthlyKm}
              aria-label="Monthly distance in km"
              onChange={(e) => setMonthlyKm(Number(e.target.value))}
              className="ak-slider"
            />
          </div>

          {car.powertrain === 'ev' && (
            <AkTnbBillSlider kwh={homeBaselineKwh} onChangeKwh={setHomeBaselineKwh} />
          )}

          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="text-xs font-semibold text-[var(--text-secondary)]">
              Bank flat rate
              <div className="text-[11px] font-medium">Ask your bank for this number</div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => stepRate(-0.1)}
                aria-label="Lower flat rate"
                className="inline-flex size-11 items-center justify-center rounded-full bg-[var(--bg-soft)] text-[var(--text-primary)] cursor-pointer"
              >
                <Minus size={16} strokeWidth={2} />
              </button>
              <span className="w-14 text-center tabular-nums text-sm font-bold text-[var(--text-primary)]">
                {flatInterestRatePct.toFixed(1)}%
              </span>
              <button
                type="button"
                onClick={() => stepRate(0.1)}
                aria-label="Raise flat rate"
                className="inline-flex size-11 items-center justify-center rounded-full bg-[var(--bg-soft)] text-[var(--text-primary)] cursor-pointer"
              >
                <Plus size={16} strokeWidth={2} />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Loan tenure</span>
            <div className="flex gap-1.5">
              {[5, 7, 9].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setTenureYears(yr)}
                  className={`min-h-[44px] min-w-[44px] rounded-full px-3 text-xs font-bold cursor-pointer ${
                    tenureYears === yr
                      ? 'bg-[var(--bg-inverse)] text-[var(--text-inverse)]'
                      : 'bg-[var(--bg-soft)] text-[var(--text-primary)]'
                  }`}
                >
                  {yr}y
                </button>
              ))}
            </div>
          </div>
        </section>

        </div>

        <p className="text-xs leading-5 text-[var(--text-secondary)] px-1">
          {car.powertrain !== 'ev' && (
            <>
              Fuel price: {FUEL_PRICES.source}, updated {formatFuelPriceDate()}.{' '}
            </>
          )}
          Car price is a sample.{' '}
          <button
            type="button"
            onClick={() => navigate('assumptions')}
            className="font-semibold text-[var(--brand-green)] underline cursor-pointer"
          >
            Where the numbers come from
          </button>
          <br />
          Not included: parking, tolls and depreciation.
        </p>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => navigate('affordability-check')}
            className="flex w-full min-h-[52px] items-center justify-center gap-2 rounded-full bg-[var(--bg-inverse)] px-6 text-sm font-bold text-[var(--text-inverse)] cursor-pointer"
          >
            <span>Check if I can afford it</span>
            <ArrowRight size={18} strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={() => navigate('go-deeper')}
            className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-full border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] px-6 text-sm font-bold text-[var(--text-primary)] hover:bg-[var(--bg-soft)] cursor-pointer"
          >
            <span>Go deeper on your numbers</span>
            <ArrowRight size={16} strokeWidth={2} />
          </button>
        </div>
      </main>
    </div>
  );
}

export function AffordabilityCheckScreen() {
  const {
    selectedCarId,
    monthlyTakeHomeRm,
    setMonthlyTakeHomeRm,
    selectCar,
  } = useAutokiraStore();
  const params = useOwnershipParams();

  const car = findCatalogCar(selectedCarId);
  const breakdown = calculateTrueMonthlyCost(car, params);

  const check = evaluateAffordability(breakdown.totalMonthlyRm, monthlyTakeHomeRm);
  const cheaper = findCheaperAlternative(
    ALL_CATALOG_CARS,
    car,
    params,
    Math.round(monthlyTakeHomeRm * 0.2)
  );

  const tone =
    check.status === 'comfortable'
      ? 'soft'
      : check.status === 'tight'
      ? 'warn'
      : 'danger';

  return (
    <div className="space-y-4">
      <AkTopBar kicker="BUDGET CHECK" showBack />

      <main className="space-y-4 px-5">
        <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
          Can I afford it?
        </h1>

        <section className="rounded-[20px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--text-secondary)]">
              MONTHLY TAKE-HOME
            </span>
            <span className="tabular-nums text-base font-extrabold text-[var(--text-primary)]">
              {formatRm(monthlyTakeHomeRm)}
            </span>
          </div>
          <input
            type="range"
            min={2500}
            max={15000}
            step={250}
            value={monthlyTakeHomeRm}
            aria-label="Monthly take-home income"
            onChange={(e) => setMonthlyTakeHomeRm(Number(e.target.value))}
            className="ak-slider"
          />
        </section>

        <section className="rounded-[24px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <AkBadge tone={tone}>{check.statusLabel}</AkBadge>
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              Your target 20%
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="tabular-nums text-[40px] font-extrabold leading-none text-[var(--text-primary)]">
              {check.ratioPct}%
            </span>
            <span className="text-sm font-medium text-[var(--text-secondary)]">
              of your take-home pay
            </span>
          </div>

          <div className="relative h-3 w-full overflow-hidden rounded-full bg-[var(--bg-soft)]">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${Math.min(100, check.ratioPct * 2)}%`,
                backgroundColor:
                  check.status === 'comfortable'
                    ? 'var(--brand-green)'
                    : check.status === 'tight'
                    ? 'var(--text-warn)'
                    : 'var(--text-danger)',
              }}
            />
          </div>

          <div className="flex justify-between text-xs font-medium text-[var(--text-secondary)] tabular-nums">
            <span>
              {formatRm(breakdown.totalMonthlyRm)} of {formatRm(monthlyTakeHomeRm)}
            </span>
            <span>{car.shortName}</span>
          </div>
        </section>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-[20px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              You keep each month
            </div>
            <div className="mt-1 tabular-nums text-xl font-extrabold text-[var(--text-primary)]">
              {formatRm(check.keepEachMonthRm)}
            </div>
          </div>
          <div className="rounded-[20px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">Car cost per year</div>
            <div className="mt-1 tabular-nums text-xl font-extrabold text-[var(--text-primary)]">
              {formatRm(check.yearlyCostRm)}
            </div>
          </div>
        </div>

        <section className="rounded-[20px] bg-[var(--bg-soft)] p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
            <Sparkles size={16} strokeWidth={1.75} className="text-[var(--brand-green)]" />
            <span>
              {check.status === 'comfortable'
                ? 'Within the 20% rule'
                : 'Ways to get closer to 20%'}
            </span>
          </div>
          {check.status === 'comfortable' ? (
            <p className="text-xs leading-5 text-[var(--text-secondary)]">
              This leaves comfortable room for savings, emergencies, tolls and parking.
            </p>
          ) : (
            <ul className="space-y-1.5 text-xs leading-5 text-[var(--text-secondary)]">
              {check.suggestedExtraDownRm > 0 && (
                <li>
                  Add about {formatRm(check.suggestedExtraDownRm)} to your down payment.
                </li>
              )}
              {cheaper && (
                <li>
                  Or look at{' '}
                  <button
                    type="button"
                    onClick={() => selectCar(cheaper.car.id, 'affordability-check')}
                    className="font-bold text-[var(--brand-green)] underline cursor-pointer"
                  >
                    {cheaper.car.name}
                  </button>{' '}
                  at about {formatRm(cheaper.breakdown.totalMonthlyRm)} a month.
                </li>
              )}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}

export function CompareCarsScreen() {
  const {
    compareCarAId,
    compareCarBId,
    setCompareCarA,
    setCompareCarB,
  } = useAutokiraStore();
  const params = useOwnershipParams();

  const carA = findCatalogCar(compareCarAId);
  const carB = findCatalogCar(compareCarBId);

  const costA = calculateTrueMonthlyCost(carA, params);
  const costB = calculateTrueMonthlyCost(carB, params);

  const diffMonthly = Math.abs(costA.totalMonthlyRm - costB.totalMonthlyRm);
  const diffFiveYear = diffMonthly * 60;
  const winner = costA.totalMonthlyRm <= costB.totalMonthlyRm ? carA : carB;

  const compareRows = [
    { label: 'Monthly cost', a: costA.totalMonthlyRm, b: costB.totalMonthlyRm, bold: true },
    { label: 'Financing', a: costA.financingRm, b: costB.financingRm },
    { label: 'Fuel / Charging', a: costA.energyRm, b: costB.energyRm },
    { label: 'Insurance and tax', a: costA.insuranceAndTaxRm, b: costB.insuranceAndTaxRm },
    { label: 'Service and upkeep', a: costA.serviceAndUpkeepRm, b: costB.serviceAndUpkeepRm },
  ];

  return (
    <div className="space-y-4">
      <AkTopBar kicker="COMPARE" showBack />

      <main className="space-y-4 px-5">
        <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
          Compare cars
        </h1>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-[20px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
            <select
              aria-label="First car"
              value={carA.id}
              onChange={(e) => setCompareCarA(e.target.value)}
              className="w-full rounded-lg bg-[var(--bg-canvas)] px-2 py-1.5 text-xs font-bold text-[var(--text-primary)]"
            >
              {ALL_CATALOG_CARS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.shortName}
                </option>
              ))}
            </select>
            <div className="tabular-nums text-lg font-extrabold text-[var(--brand-green)]">
              {formatRm(costA.totalMonthlyRm)}
              <span className="text-[11px] font-medium text-[var(--text-secondary)]"> / mo</span>
            </div>
          </div>

          <div className="rounded-[20px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
            <select
              aria-label="Second car"
              value={carB.id}
              onChange={(e) => setCompareCarB(e.target.value)}
              className="w-full rounded-lg bg-[var(--bg-canvas)] px-2 py-1.5 text-xs font-bold text-[var(--text-primary)]"
            >
              {ALL_CATALOG_CARS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.shortName}
                </option>
              ))}
            </select>
            <div className="tabular-nums text-lg font-extrabold text-[var(--text-primary)]">
              {formatRm(costB.totalMonthlyRm)}
              <span className="text-[11px] font-medium text-[var(--text-secondary)]"> / mo</span>
            </div>
          </div>
        </div>

        <section className="rounded-[24px] bg-[var(--bg-inverse)] p-5 text-[var(--text-inverse)] space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--bg-accent)]">
            <CheckCircle2 size={14} strokeWidth={2} />
            <span>{winner.shortName} COSTS LESS BY</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="tabular-nums text-[32px] font-extrabold leading-none">
              {formatRm(diffMonthly)}
            </span>
            <span className="text-sm font-medium text-white/80">a month</span>
          </div>
          <p className="text-xs text-white/80 tabular-nums">
            About {formatRm(diffFiveYear)} over 5 years. Sample estimate.
          </p>
        </section>

        <section className="rounded-[24px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="grid grid-cols-[1.2fr_1fr_1fr] bg-[var(--bg-soft)] px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
            <span>Item</span>
            <span className="text-right">{carA.shortName}</span>
            <span className="text-right">{carB.shortName}</span>
          </div>
          <div className="divide-y divide-[var(--stroke-subtle)]">
            {compareRows.map((r) => (
              <div
                key={r.label}
                className={`grid grid-cols-[1.2fr_1fr_1fr] items-center px-4 py-3 text-xs ${
                  r.bold ? 'font-bold text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                <span>{r.label}</span>
                <span className="text-right tabular-nums font-semibold text-[var(--text-primary)]">
                  {formatRm(r.a)}
                </span>
                <span className="text-right tabular-nums font-semibold text-[var(--text-primary)]">
                  {formatRm(r.b)}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
