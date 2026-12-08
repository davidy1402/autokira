import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calendar,
  Car,
  Check,
  ChevronRight,
  Coins,
  Copy,
  FileSpreadsheet,
  FlaskConical,
  Fuel,
  GitCompareArrows,
  Landmark,
  Layers,
  Trash2,
  Wallet,
} from 'lucide-react';
import { ALL_CATALOG_CARS, findCatalogCar } from '../../data/autokiraCatalog';
import { AppScreen, useAutokiraStore, useOwnershipParams } from '../../stores/autokira.store';
import {
  calculateFiveYearEconomicCost,
  calculateMonthlyFinancing,
  calculateTrueMonthlyCost,
  PowertrainType,
} from '../../utils/ownershipMath';
import { AkBadge, AkTnbBillSlider, AkTopBar, formatRm } from './AkPrimitives';
import { FUEL_PRICES, formatFuelPriceDate } from '../../data/fuelPrice';

function useCurrentCarAndParams() {
  const s = useAutokiraStore();
  const params = useOwnershipParams();
  const car = findCatalogCar(s.selectedCarId);
  return { car, params, store: s };
}

export function GoDeeperScreen() {
  const { navigate } = useAutokiraStore();

  type DeepItem = {
    title: string;
    subtitle: string;
    screen: AppScreen;
    icon: React.ReactNode;
  };
  const items: DeepItem[] = [
    {
      title: 'Car and loan setup',
      subtitle: 'Model, down payment, EIR, tenure',
      screen: 'car-loan-setup',
      icon: <Car size={18} strokeWidth={1.75} />,
    },
    {
      title: 'Driving habits',
      subtitle: 'Monthly km, fuel or EV charging',
      screen: 'driving-habits',
      icon: <Fuel size={18} strokeWidth={1.75} />,
    },
    {
      title: '5-year cost',
      subtitle: 'Resale loss, interest, running costs',
      screen: 'five-year-cost',
      icon: <Calendar size={18} strokeWidth={1.75} />,
    },
    {
      title: 'Cash or finance?',
      subtitle: 'Compare upfront cash vs 9-year loan',
      screen: 'cash-or-loan',
      icon: <Coins size={18} strokeWidth={1.75} />,
    },
    {
      title: 'Loan details',
      subtitle: 'Reducing balance (EIR) vs flat rate',
      screen: 'loan-details',
      icon: <Landmark size={18} strokeWidth={1.75} />,
    },
    {
      title: 'What if things change?',
      subtitle: 'Resale sensitivity & quick tests',
      screen: 'what-if',
      icon: <FlaskConical size={18} strokeWidth={1.75} />,
    },
    {
      title: 'Costs we may have missed',
      subtitle: 'Parking, tolls and tyre savings',
      screen: 'hidden-costs',
      icon: <Wallet size={18} strokeWidth={1.75} />,
    },
    {
      title: 'Where the numbers come from',
      subtitle: 'Assumptions, guesses and live data',
      screen: 'assumptions',
      icon: <BookOpen size={18} strokeWidth={1.75} />,
    },
    {
      title: 'Export my report',
      subtitle: 'Shareable summary of your estimate',
      screen: 'export-report',
      icon: <FileSpreadsheet size={18} strokeWidth={1.75} />,
    },
  ];

  const groups: { title: string; screens: AppScreen[] }[] = [
    { title: 'Adjust your numbers', screens: ['car-loan-setup', 'driving-habits', 'hidden-costs'] },
    { title: 'Understand the cost', screens: ['five-year-cost', 'cash-or-loan', 'loan-details', 'what-if'] },
    { title: 'Check and share', screens: ['assumptions', 'export-report'] },
  ];

  return (
    <div className="space-y-4">
      <AkTopBar kicker="DEEP DIVE" showBack />

      <main className="space-y-4 px-5">
        <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
          Go deeper on your numbers
        </h1>

        <div className="space-y-4 md:grid md:grid-cols-2 md:items-start md:gap-4 md:space-y-0">
        {groups.map((group) => (
        <section key={group.title} className="space-y-2">
          <h2 className="px-1 text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--text-secondary)]">
            {group.title}
          </h2>
        <div className="divide-y divide-[var(--stroke-subtle)] rounded-[24px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          {group.screens
            .map((id) => items.find((i) => i.screen === id))
            .filter((i): i is DeepItem => Boolean(i))
            .map((item) => (
            <button
              key={item.screen}
              type="button"
              onClick={() => navigate(item.screen)}
              className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[var(--bg-soft)]/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-soft)] text-[var(--brand-green)]">
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--text-primary)]">{item.title}</div>
                  <div className="truncate text-xs text-[var(--text-secondary)]">
                    {item.subtitle}
                  </div>
                </div>
              </div>
              <ChevronRight size={18} strokeWidth={1.75} className="shrink-0 text-[var(--text-muted)]" />
            </button>
          ))}
        </div>
        </section>
        ))}
        </div>
      </main>
    </div>
  );
}

export function CarLoanSetupScreen() {
  const { car, store } = useCurrentCarAndParams();
  const [filterType, setFilterType] = useState<PowertrainType>(car.powertrain);
  const filteredCars = ALL_CATALOG_CARS.filter((c) => c.powertrain === filterType);
  const displayCars = filteredCars.length > 0 ? filteredCars : ALL_CATALOG_CARS;

  const isDownPaymentInvalid = store.downPaymentRm > car.priceRm;
  const { eirPct } = calculateMonthlyFinancing(
    car.priceRm,
    store.downPaymentRm,
    store.tenureYears,
    store.flatInterestRatePct
  );

  return (
    <div className="space-y-4">
      <AkTopBar kicker="ADJUST YOUR NUMBERS" showBack />

      <main className="space-y-4 px-5">
        <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
          Your car and loan
        </h1>

        <div className="grid grid-cols-3 gap-2">
          {(['petrol', 'hybrid', 'ev'] as const).map((pt) => {
            const label = pt === 'ev' ? 'Electric' : pt === 'hybrid' ? 'Hybrid' : 'Petrol';
            const active = filterType === pt;
            const available = ALL_CATALOG_CARS.some((c) => c.powertrain === pt);
            return (
              <button
                key={pt}
                type="button"
                disabled={!available}
                onClick={() => {
                  setFilterType(pt);
                  const first = ALL_CATALOG_CARS.find((c) => c.powertrain === pt);
                  if (first) store.selectCar(first.id);
                }}
                className={`min-h-[40px] rounded-full text-xs font-bold transition-colors cursor-pointer disabled:opacity-45 ${
                  active
                    ? 'bg-[var(--bg-inverse)] text-[var(--text-inverse)]'
                    : 'border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <section className="space-y-3 rounded-[24px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--text-secondary)]">
            VEHICLE AND LOAN
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Car model</span>
            <select
              value={car.id}
              onChange={(e) => store.selectCar(e.target.value)}
              className="w-full min-h-[42px] rounded-[14px] border border-[var(--stroke-subtle)] bg-[var(--bg-canvas)] px-3 text-sm font-bold text-[var(--text-primary)]"
            >
              {displayCars.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-center justify-between py-1 text-sm">
            <span className="text-[var(--text-secondary)]">On-the-road price</span>
            <span className="tabular-nums font-bold text-[var(--text-primary)]">
              {formatRm(car.priceRm)}
            </span>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              Down payment (RM)
            </span>
            <input
              type="number"
              min={0}
              step={500}
              value={store.downPaymentRm}
              onChange={(e) => store.setDownPaymentRm(Math.max(0, Number(e.target.value) || 0))}
              className={`w-full min-h-[42px] rounded-[14px] border px-3 tabular-nums text-sm font-bold bg-[var(--bg-canvas)] text-[var(--text-primary)] ${
                isDownPaymentInvalid ? 'border-[var(--text-danger)]' : 'border-[var(--stroke-subtle)]'
              }`}
            />
          </label>

          {isDownPaymentInvalid && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[16px] bg-[var(--bg-danger-soft)] p-3 text-xs font-semibold text-[var(--text-danger)]"
            >
              <AlertCircle size={16} strokeWidth={2} className="mt-0.5 shrink-0" />
              <span>
                Down payment cannot exceed the car price ({formatRm(car.priceRm)}). Lower your
                deposit to continue.
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                Flat rate (% p.a.)
              </span>
              <input
                type="number"
                min={0}
                max={12}
                step={0.1}
                value={store.flatInterestRatePct}
                onChange={(e) =>
                  store.setFlatInterestRatePct(Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full min-h-[42px] rounded-[14px] border border-[var(--stroke-subtle)] bg-[var(--bg-canvas)] px-3 tabular-nums text-sm font-bold text-[var(--text-primary)]"
              />
            </label>
            <div className="space-y-1">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                Effective rate (EIR)
              </span>
              <div className="flex min-h-[42px] items-center rounded-[14px] bg-[var(--bg-soft)] px-3 tabular-nums text-sm font-bold text-[var(--brand-green)]">
                {eirPct}% p.a.
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Loan tenure</span>
            <div className="grid grid-cols-3 gap-2">
              {[5, 7, 9].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => store.setTenureYears(yr)}
                  className={`min-h-[40px] rounded-full text-xs font-bold cursor-pointer ${
                    store.tenureYears === yr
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

        <p className="text-xs leading-5 text-[var(--text-secondary)] px-1">
          EIR is the real yearly interest on your loan. Check the rate on your bank offer.
        </p>

        <button
          type="button"
          disabled={isDownPaymentInvalid}
          onClick={() => store.navigate('driving-habits')}
          className="flex w-full min-h-[52px] items-center justify-center gap-2 rounded-full bg-[var(--bg-inverse)] px-6 text-sm font-bold text-[var(--text-inverse)] disabled:opacity-40 cursor-pointer"
        >
          <span>Next: Driving habits</span>
          <ArrowRight size={18} strokeWidth={2} />
        </button>
      </main>
    </div>
  );
}

export function DrivingHabitsScreen() {
  const { car, params, store } = useCurrentCarAndParams();
  const isEv = car.powertrain === 'ev';
  const breakdown = calculateTrueMonthlyCost(car, params);

  return (
    <div className="space-y-4">
      <AkTopBar kicker="ADJUST YOUR NUMBERS" showBack />

      <main className="space-y-4 px-5">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
            {isEv ? 'Your charging habits' : 'Your driving habits'}
          </h1>
          <AkBadge tone="soft">{isEv ? 'Electric' : 'Petrol'}</AkBadge>
        </div>

        <section className="space-y-3 rounded-[24px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--text-secondary)]">
            MONTHLY DISTANCE
          </div>
          <div className="tabular-nums text-[32px] font-extrabold leading-none text-[var(--text-primary)]">
            {store.monthlyKm.toLocaleString()} km
          </div>
          <input
            type="range"
            min={500}
            max={3000}
            step={100}
            value={store.monthlyKm}
            aria-label="Monthly distance"
            onChange={(e) => store.setMonthlyKm(Number(e.target.value))}
            className="ak-slider"
          />
          <div className="flex justify-between text-xs text-[var(--text-muted)] tabular-nums">
            <span>500 km</span>
            <span>3,000 km</span>
          </div>
        </section>

        <section className="rounded-[24px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--stroke-subtle)]">
          {isEv ? (
            <>
              <div className="p-4">
                <AkTnbBillSlider
                  kwh={store.homeBaselineKwh}
                  onChangeKwh={store.setHomeBaselineKwh}
                />
              </div>
              <div className="flex justify-between px-4 py-3 text-sm">
                <span className="text-[var(--text-secondary)]">Energy use</span>
                <span className="tabular-nums font-bold text-[var(--text-primary)]">
                  {car.consumptionPer100Km} kWh / 100 km
                </span>
              </div>
              <div className="flex justify-between px-4 py-3 text-sm">
                <span className="text-[var(--text-secondary)]">Est. home charging</span>
                <span className="tabular-nums font-bold text-[var(--brand-green)]">
                  {formatRm(breakdown.energyRm)} / month
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-2.5 px-4 py-3 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-[var(--text-secondary)]">RON95 price you pay</span>
                  <span className="tabular-nums font-bold text-[var(--text-primary)]">
                    RM {params.petrolPricePerLitre.toFixed(2)} / L
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Fuel subsidy">
                  {(
                    [
                      { id: 'budi95', label: 'BUDI95', sub: `RM ${FUEL_PRICES.ron95Budi95.toFixed(2)}` },
                      { id: 'none', label: 'No subsidy', sub: `RM ${FUEL_PRICES.ron95.toFixed(2)}` },
                      { id: 'custom', label: 'My own', sub: 'Type it' },
                    ] as const
                  ).map((opt) => {
                    const active = store.fuelSubsidy === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() =>
                          opt.id === 'custom'
                            ? store.setPetrolPricePerLitre(params.petrolPricePerLitre)
                            : store.setFuelSubsidy(opt.id)
                        }
                        className={`min-h-[52px] rounded-[14px] px-2 text-center cursor-pointer ${
                          active
                            ? 'bg-[var(--bg-inverse)] text-[var(--text-inverse)]'
                            : 'border border-[var(--stroke-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]'
                        }`}
                      >
                        <div className="text-xs font-bold">{opt.label}</div>
                        <div className="text-[11px] tabular-nums opacity-80">{opt.sub}</div>
                      </button>
                    );
                  })}
                </div>
                {store.fuelSubsidy === 'custom' && (
                  <label className="flex items-center justify-between gap-3">
                    <span className="text-[var(--text-secondary)]">Your price per litre (RM)</span>
                    <input
                      type="number"
                      min={0.5}
                      max={10}
                      step={0.01}
                      value={store.petrolPricePerLitre}
                      onChange={(e) =>
                        store.setPetrolPricePerLitre(
                          Math.max(0.5, Number(e.target.value) || FUEL_PRICES.ron95)
                        )
                      }
                      className="w-24 min-h-[44px] rounded-[10px] border border-[var(--stroke-subtle)] bg-[var(--bg-canvas)] px-2.5 text-right tabular-nums font-bold text-[var(--text-primary)]"
                    />
                  </label>
                )}
                <p className="text-[11px] leading-4 text-[var(--text-secondary)]">
                  BUDI95 is the subsidised price for eligible Malaysians. Weekly prices from{' '}
                  {FUEL_PRICES.source}, updated {formatFuelPriceDate()}.
                </p>
              </div>
              <div className="flex justify-between px-4 py-3 text-sm">
                <span className="text-[var(--text-secondary)]">Fuel use</span>
                <span className="tabular-nums font-bold text-[var(--text-primary)]">
                  {car.consumptionPer100Km} L / 100 km
                </span>
              </div>
            </>
          )}
          <div className="flex justify-between px-4 py-3 text-sm">
            <span className="text-[var(--text-secondary)]">Insurance &amp; road tax</span>
            <span className="tabular-nums font-bold text-[var(--text-primary)]">
              {formatRm(breakdown.insuranceAndTaxRm * 12)} / year
            </span>
          </div>
          <div className="flex justify-between px-4 py-3 text-sm">
            <span className="text-[var(--text-secondary)]">Service per year</span>
            <span className="tabular-nums font-bold text-[var(--text-primary)]">
              {formatRm(car.annualMaintenanceRm)}
            </span>
          </div>
        </section>

        <button
          type="button"
          onClick={() => store.navigate('true-monthly-cost')}
          className="flex w-full min-h-[52px] items-center justify-center gap-2 rounded-full bg-[var(--bg-inverse)] px-6 text-sm font-bold text-[var(--text-inverse)] cursor-pointer"
        >
          <span>See my updated monthly cost</span>
          <ArrowRight size={18} strokeWidth={2} />
        </button>
      </main>
    </div>
  );
}

export function FiveYearCostScreen() {
  const { car, params, store } = useCurrentCarAndParams();
  const econ = calculateFiveYearEconomicCost(car, params, store.resaleValue5YrRm);

  return (
    <div className="space-y-4">
      <AkTopBar kicker="OWNERSHIP OUTLOOK" showBack />

      <main className="space-y-4 px-5">
        <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
          5-year cost
        </h1>

        <section className="rounded-[24px] bg-[var(--bg-inverse)] p-5 text-[var(--text-inverse)] space-y-2">
          <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--bg-accent)]">
            ESTIMATED 5-YEAR COST
          </div>
          <div className="tabular-nums text-[36px] font-extrabold leading-none">
            {formatRm(econ.fiveYearCostRm)}
          </div>
          <p className="text-xs leading-5 text-white/80">
            Includes value lost when you sell the car after 5 years for about{' '}
            {formatRm(store.resaleValue5YrRm)}. Spread out, that is about{' '}
            {formatRm(econ.monthlyEquivalentRm)} a month, more than your monthly bills because of
            that resale loss.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">Where it goes</h2>
          <div className="rounded-[22px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--stroke-subtle)]">
            <div className="flex justify-between px-4 py-3 text-sm">
              <span className="text-[var(--text-secondary)]">Value lost on resale</span>
              <span className="tabular-nums font-bold text-[var(--text-primary)]">
                {formatRm(econ.valueLostOnResaleRm)}
              </span>
            </div>
            <div className="flex justify-between px-4 py-3 text-sm">
              <span className="text-[var(--text-secondary)]">Loan interest (5 yrs)</span>
              <span className="tabular-nums font-bold text-[var(--text-primary)]">
                {formatRm(econ.loanInterest5YrRm)}
              </span>
            </div>
            <div className="flex justify-between px-4 py-3 text-sm">
              <span className="text-[var(--text-secondary)]">Running costs</span>
              <span className="tabular-nums font-bold text-[var(--text-primary)]">
                {formatRm(econ.runningCosts5YrRm)}
              </span>
            </div>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[var(--text-primary)]">Year by year</h2>
          <div className="rounded-[22px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--stroke-subtle)]">
            {econ.yearByYear.map((row) => (
              <div key={row.year} className="flex justify-between px-4 py-3 text-sm">
                <span className="text-[var(--text-secondary)]">Year {row.year}</span>
                <span className="tabular-nums font-bold text-[var(--text-primary)]">
                  {formatRm(row.costRm)}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export function CashOrLoanScreen() {
  const { car, params, store } = useCurrentCarAndParams();
  const econ = calculateFiveYearEconomicCost(car, params, store.resaleValue5YrRm);

  return (
    <div className="space-y-4">
      <AkTopBar kicker="BUYING OPTIONS" showBack />

      <main className="space-y-4 px-5">
        <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
          Cash or finance?
        </h1>

        <section className="rounded-[24px] bg-[var(--bg-inverse)] p-5 text-[var(--text-inverse)] space-y-1.5">
          <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--bg-accent)]">
            EXTRA COST OF FINANCING
          </div>
          <div className="tabular-nums text-[34px] font-extrabold leading-none">
            {formatRm(econ.loanInterest5YrRm)}
          </div>
          <p className="text-xs text-white/80">Interest paid in the first 5 years.</p>
        </section>

        <div className="grid grid-cols-2 gap-3">
          <section className="rounded-[22px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
            <AkBadge tone="soft">PAY CASH</AkBadge>
            <div className="tabular-nums text-xl font-extrabold text-[var(--text-primary)]">
              {formatRm(econ.payCash5YrCostRm)}
            </div>
            <div className="text-xs text-[var(--text-secondary)]">5-year net cost</div>
            <div className="pt-2 border-t border-[var(--stroke-subtle)] text-xs">
              <div className="text-[var(--text-muted)]">Pay upfront</div>
              <div className="tabular-nums font-bold text-[var(--text-primary)]">
                {formatRm(car.priceRm)}
              </div>
            </div>
          </section>

          <section className="rounded-[22px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
            <AkBadge tone="warn">USE A LOAN</AkBadge>
            <div className="tabular-nums text-xl font-extrabold text-[var(--text-primary)]">
              {formatRm(econ.fiveYearCostRm)}
            </div>
            <div className="text-xs text-[var(--text-secondary)]">5-year net cost</div>
            <div className="pt-2 border-t border-[var(--stroke-subtle)] space-y-1 text-xs">
              <div>
                <span className="text-[var(--text-muted)]">Pay upfront: </span>
                <span className="tabular-nums font-bold text-[var(--text-primary)]">
                  {formatRm(store.downPaymentRm)}
                </span>
              </div>
              <div>
                <span className="text-[var(--text-muted)]">Still owed (5y): </span>
                <span className="tabular-nums font-bold text-[var(--text-primary)]">
                  {formatRm(econ.stillOwedAfter5YearsRm)}
                </span>
              </div>
            </div>
          </section>
        </div>

        <p className="text-xs leading-5 text-[var(--text-secondary)] px-1">
          Assumes you sell after 5 years at about {formatRm(store.resaleValue5YrRm)} and repay the
          remaining loan then.
        </p>
      </main>
    </div>
  );
}

export function LoanDetailsScreen() {
  const { car, store } = useCurrentCarAndParams();
  const fin = calculateMonthlyFinancing(
    car.priceRm,
    store.downPaymentRm,
    store.tenureYears,
    store.flatInterestRatePct
  );

  return (
    <div className="space-y-4">
      <AkTopBar kicker="FINANCING DETAILS" showBack />

      <main className="space-y-4 px-5">
        <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
          Understand your loan
        </h1>

        <section className="rounded-[24px] bg-[var(--bg-inverse)] p-5 text-[var(--text-inverse)] space-y-1.5">
          <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--bg-accent)]">
            ESTIMATED MONTHLY REPAYMENT
          </div>
          <div className="tabular-nums text-[36px] font-extrabold leading-none">
            {formatRm(fin.monthlyLoanRm)}
          </div>
          <p className="text-xs text-white/80 tabular-nums">
            {fin.eirPct}% EIR ({store.flatInterestRatePct}% flat) for {store.tenureYears} years
          </p>
        </section>

        <section className="rounded-[22px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--stroke-subtle)]">
          <div className="flex justify-between px-4 py-3 text-sm">
            <span className="text-[var(--text-secondary)]">Amount you borrow</span>
            <span className="tabular-nums font-bold text-[var(--text-primary)]">
              {formatRm(fin.loanAmountRm)}
            </span>
          </div>
          <div className="flex justify-between px-4 py-3 text-sm">
            <span className="text-[var(--text-secondary)]">Yearly rate (EIR)</span>
            <span className="tabular-nums font-bold text-[var(--brand-green)]">{fin.eirPct}%</span>
          </div>
          <div className="flex justify-between px-4 py-3 text-sm">
            <span className="text-[var(--text-secondary)]">Total interest</span>
            <span className="tabular-nums font-bold text-[var(--text-primary)]">
              {formatRm(fin.totalInterestRm)}
            </span>
          </div>
          <div className="flex justify-between px-4 py-3 text-sm">
            <span className="text-[var(--text-secondary)]">Total you repay</span>
            <span className="tabular-nums font-bold text-[var(--text-primary)]">
              {formatRm(fin.totalRepayRm)}
            </span>
          </div>
        </section>

        <section className="space-y-2.5 rounded-[22px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="text-sm font-bold text-[var(--text-primary)]">
            Which method is on your offer?
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: 'reducing', label: 'Reducing (EIR)' },
                { id: 'flat', label: 'Flat rate' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => store.setLoanMethod(opt.id)}
                className={`min-h-[40px] rounded-full text-xs font-bold cursor-pointer ${
                  store.loanMethod === opt.id
                    ? 'bg-[var(--bg-inverse)] text-[var(--text-inverse)]'
                    : 'bg-[var(--bg-soft)] text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <p className="text-xs leading-5 text-[var(--text-secondary)]">
            {store.loanMethod === 'reducing'
              ? `EIR charges interest on what you still owe. About ${store.flatInterestRatePct}% flat costs roughly the same as ${fin.eirPct}% EIR here, so always compare EIR.`
              : `Flat rate (${store.flatInterestRatePct}%) charges interest on the full original loan all the time, which equals ~${fin.eirPct}% effective annual rate (EIR).`}
          </p>
        </section>
      </main>
    </div>
  );
}

export function WhatIfScreen() {
  const { car, params, store } = useCurrentCarAndParams();
  const baseResale = Math.round(car.priceRm * 0.5);
  const baseEcon = calculateFiveYearEconomicCost(car, params, baseResale);
  const currentEcon = calculateFiveYearEconomicCost(car, params, store.resaleValue5YrRm);
  const monthly = calculateTrueMonthlyCost(car, params);

  const delta = currentEcon.fiveYearCostRm - baseEcon.fiveYearCostRm;
  const minResale = Math.round(car.priceRm * 0.25);
  const maxResale = Math.round(car.priceRm * 0.75);

  return (
    <div className="space-y-4">
      <AkTopBar kicker="WHAT-IF LAB" showBack />

      <main className="space-y-4 px-5">
        <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
          What if things change?
        </h1>

        <section className="space-y-3 rounded-[24px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--text-secondary)]">
            RESALE VALUE AFTER 5 YEARS
          </div>
          <div className="tabular-nums text-[32px] font-extrabold leading-none text-[var(--text-primary)]">
            {formatRm(store.resaleValue5YrRm)}
          </div>
          <input
            type="range"
            min={minResale}
            max={maxResale}
            step={1000}
            value={Math.min(maxResale, Math.max(minResale, store.resaleValue5YrRm))}
            aria-label="Resale value after 5 years"
            onChange={(e) => store.setResaleValue5YrRm(Number(e.target.value))}
            className="ak-slider"
          />
          <div className="flex justify-between text-xs text-[var(--text-muted)] tabular-nums">
            <span>{formatRm(minResale)}</span>
            <span>{formatRm(maxResale)}</span>
          </div>
        </section>

        <section className="rounded-[24px] bg-[var(--bg-inverse)] p-5 text-[var(--text-inverse)] space-y-1.5">
          <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--bg-accent)]">
            UPDATED 5-YEAR COST
          </div>
          <div className="tabular-nums text-[34px] font-extrabold leading-none">
            {formatRm(currentEcon.fiveYearCostRm)}
          </div>
          <p className="text-xs text-white/80">
            {delta === 0
              ? `Matches base case (${formatRm(baseResale)} resale).`
              : delta > 0
              ? `${formatRm(delta)} higher than base case (${formatRm(baseResale)} resale).`
              : `${formatRm(Math.abs(delta))} lower than base case (${formatRm(baseResale)} resale).`}
          </p>
        </section>

        <section className="space-y-2">
          <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--text-secondary)]">
            TRY ANOTHER CHANGE
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                store.setPetrolPricePerLitre(Number((params.petrolPricePerLitre * 1.2).toFixed(2)))
              }
              className="min-h-[36px] rounded-full border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-bold text-[var(--text-primary)] cursor-pointer"
            >
              Fuel +20%
            </button>
            <button
              type="button"
              onClick={() => store.setDownPaymentRm(store.downPaymentRm + 5000)}
              className="min-h-[36px] rounded-full border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-bold text-[var(--text-primary)] cursor-pointer"
            >
              More deposit (+5k)
            </button>
            <button
              type="button"
              onClick={() => store.setTenureYears(7)}
              className="min-h-[36px] rounded-full border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-bold text-[var(--text-primary)] cursor-pointer"
            >
              Loan 7 years
            </button>
          </div>
        </section>

        <button
          type="button"
          onClick={() =>
            store.saveWhatIfScenario(monthly.totalMonthlyRm, currentEcon.fiveYearCostRm)
          }
          className="flex w-full min-h-[52px] items-center justify-center gap-2 rounded-full bg-[var(--bg-inverse)] px-6 text-sm font-bold text-[var(--text-inverse)] cursor-pointer"
        >
          <span>Save this scenario</span>
          <ArrowRight size={18} strokeWidth={2} />
        </button>
      </main>
    </div>
  );
}

export function HiddenCostsScreen() {
  const { car, params, store } = useCurrentCarAndParams();
  const monthly = calculateTrueMonthlyCost(car, params);
  const expectedSpend = monthly.totalMonthlyRm + store.parkingRm + store.tollsRm;
  const plannedBudget = expectedSpend + store.tyreSavingsRm;

  return (
    <div className="space-y-4">
      <AkTopBar kicker="COMPLETE YOUR COSTS" showBack />

      <main className="space-y-4 px-5">
        <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
          What did we miss?
        </h1>

        <section className="rounded-[20px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
              CURRENT ESTIMATE
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              Loan, energy, insurance, tax &amp; service
            </div>
          </div>
          <div className="tabular-nums text-xl font-extrabold text-[var(--text-primary)]">
            {formatRm(monthly.totalMonthlyRm)}
          </div>
        </section>

        <section className="space-y-2.5">
          <div className="text-sm font-bold text-[var(--text-primary)]">Other monthly costs</div>
          <div className="rounded-[22px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--stroke-subtle)]">
            {(
              [
                { label: 'Parking', field: 'parkingRm', val: store.parkingRm },
                { label: 'Tolls', field: 'tollsRm', val: store.tollsRm },
                { label: 'Tyre savings', field: 'tyreSavingsRm', val: store.tyreSavingsRm },
              ] as const
            ).map((row) => (
              <div key={row.field} className="flex items-center justify-between px-4 py-3">
                <span className="text-sm font-medium text-[var(--text-secondary)]">{row.label}</span>
                <input
                  type="number"
                  min={0}
                  step={10}
                  value={row.val}
                  aria-label={row.label}
                  onChange={(e) =>
                    store.setHiddenCost(row.field, Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-24 min-h-[38px] rounded-[10px] border border-[var(--stroke-subtle)] bg-[var(--bg-canvas)] px-2.5 text-right tabular-nums text-sm font-bold text-[var(--text-primary)]"
                />
              </div>
            ))}
          </div>
          <p className="text-xs text-[var(--text-secondary)] px-1">
            Tyre savings are money you set aside. You only spend it when you need new tyres.
          </p>
        </section>

        <section className="rounded-[24px] bg-[var(--bg-inverse)] p-5 text-[var(--text-inverse)] space-y-1.5">
          <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--bg-accent)]">
            YOUR PLANNED MONTHLY BUDGET
          </div>
          <div className="tabular-nums text-[36px] font-extrabold leading-none">
            {formatRm(plannedBudget)}
          </div>
          <p className="text-xs text-white/80 tabular-nums">
            {formatRm(expectedSpend)} expected spending plus {formatRm(store.tyreSavingsRm)} tyre
            savings.
          </p>
        </section>
      </main>
    </div>
  );
}

export function AssumptionsScreen() {
  const { car, params, store } = useCurrentCarAndParams();
  const fin = calculateMonthlyFinancing(
    car.priceRm,
    store.downPaymentRm,
    store.tenureYears,
    store.flatInterestRatePct
  );
  const monthly = calculateTrueMonthlyCost(car, params);

  return (
    <div className="space-y-4">
      <AkTopBar kicker="ESTIMATE CONFIDENCE" showBack />

      <main className="space-y-4 px-5">
        <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
          Where the numbers come from
        </h1>

        <section className="rounded-[20px] bg-[var(--bg-warn-soft)] p-4 text-[var(--text-warn)] space-y-1">
          <div className="text-xs font-bold uppercase tracking-[0.06em]">
            SAMPLE ESTIMATE · Not a bank or dealer quote
          </div>
          <p className="text-xs leading-5">
            Check exact prices, insurance quotes, and bank loan EIR terms before you buy.
          </p>
        </section>

        <section className="rounded-[24px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--stroke-subtle)]">
          <div className="p-4 space-y-1">
            <div className="text-sm font-bold text-[var(--text-primary)]">Your driving habits</div>
            <p className="text-xs text-[var(--text-secondary)]">
              {store.monthlyKm.toLocaleString()} km a month. You can edit it anytime in Driving
              habits.
            </p>
          </div>
          <div className="p-4 space-y-1">
            <div className="text-sm font-bold text-[var(--text-primary)]">Your loan</div>
            <p className="text-xs text-[var(--text-secondary)]">
              {fin.eirPct}% EIR ({store.flatInterestRatePct}% flat) is an example. Confirm it with
              your lender.
            </p>
          </div>
          <div className="p-4 space-y-1">
            <div className="text-sm font-bold text-[var(--text-primary)]">Future values</div>
            <p className="text-xs text-[var(--text-secondary)]">
              {formatRm(store.resaleValue5YrRm)} resale and{' '}
              {formatRm(monthly.insuranceAndTaxRm * 12)} yearly insurance &amp; tax are estimates.
            </p>
          </div>
          <div className="p-4 space-y-1">
            <div className="text-sm font-bold text-[var(--text-primary)]">Fuel price</div>
            <p className="text-xs text-[var(--text-secondary)]">
              RM {params.petrolPricePerLitre.toFixed(2)}/L
              {store.fuelSubsidy === 'custom'
                ? ' (your own figure).'
                : store.fuelSubsidy === 'budi95'
                ? ' (BUDI95 subsidised RON95).'
                : ' (RON95 without subsidy).'}{' '}
              Official weekly prices from{' '}
              <a
                href={FUEL_PRICES.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[var(--brand-green)] underline"
              >
                {FUEL_PRICES.source}
              </a>
              , updated {formatFuelPriceDate()}. We refresh them every week.
            </p>
          </div>
          <div className="p-4 space-y-1">
            <div className="text-sm font-bold text-[var(--text-primary)]">Car prices</div>
            <p className="text-xs text-[var(--text-secondary)]">
              Sample on-the-road prices, not yet checked against each dealer. Ask for the exact
              price before you sign.
            </p>
          </div>
          <div className="p-4 space-y-1">
            <div className="text-sm font-bold text-[var(--text-primary)]">
              TNB &amp; JPJ rules
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              EV home charging uses Peninsular Malaysia TNB domestic tiers; EV road tax uses 2026 JPJ
              kW bands.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export function ExportReportScreen() {
  const { car, params, store } = useCurrentCarAndParams();
  const [copied, setCopied] = useState(false);
  const monthly = calculateTrueMonthlyCost(car, params);
  const econ = calculateFiveYearEconomicCost(car, params, store.resaleValue5YrRm);

  const handleCopy = async () => {
    const text = [
      `AUTOKIRA ESTIMATE — ${car.name}`,
      `Car price: ${formatRm(car.priceRm)}`,
      `Monthly cost: ${formatRm(monthly.totalMonthlyRm)} (Financing ${formatRm(monthly.financingRm)}, Energy ${formatRm(monthly.energyRm)}, Insurance/Tax ${formatRm(monthly.insuranceAndTaxRm)}, Service ${formatRm(monthly.serviceAndUpkeepRm)})`,
      `5-year economic cost: ${formatRm(econ.fiveYearCostRm)} (assuming ${formatRm(store.resaleValue5YrRm)} resale)`,
      `Sample estimate only. Not a bank, insurer or dealer quote.`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-4">
      <AkTopBar kicker="SHARE YOUR ESTIMATE" showBack />

      <main className="space-y-4 px-5">
        <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
          Your estimate report
        </h1>

        <section className="rounded-[26px] bg-[var(--bg-inverse)] p-5 text-[var(--text-inverse)] space-y-4">
          <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--bg-accent)]">
            AUTOKIRA ESTIMATE
          </div>
          <div className="text-xl font-bold">{car.name}</div>
          <div className="grid grid-cols-2 gap-3 rounded-[18px] bg-white/10 p-4">
            <div>
              <div className="text-[11px] uppercase text-white/75">MONTHLY COST</div>
              <div className="mt-1 tabular-nums text-2xl font-extrabold">
                {formatRm(monthly.totalMonthlyRm)}
              </div>
            </div>
            <div>
              <div className="text-[11px] uppercase text-white/75">5-YEAR COST</div>
              <div className="mt-1 tabular-nums text-2xl font-extrabold">
                {formatRm(econ.fiveYearCostRm)}
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-[22px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
          <div className="text-sm font-bold text-[var(--text-primary)]">Included in the report</div>
          <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
            <li className="flex items-center gap-2">
              <Check size={14} className="text-[var(--brand-green)]" /> Car and loan details
            </li>
            <li className="flex items-center gap-2">
              <Check size={14} className="text-[var(--brand-green)]" /> Monthly cost breakdown
            </li>
            <li className="flex items-center gap-2">
              <Check size={14} className="text-[var(--brand-green)]" /> Assumptions and exclusions
            </li>
          </ul>
        </section>

        <button
          type="button"
          onClick={handleCopy}
          className="flex w-full min-h-[52px] items-center justify-center gap-2 rounded-full bg-[var(--bg-inverse)] px-6 text-sm font-bold text-[var(--text-inverse)] cursor-pointer"
        >
          {copied ? <Check size={17} strokeWidth={2} /> : <Copy size={17} strokeWidth={2} />}
          <span>{copied ? 'Copied report summary' : 'Copy full report'}</span>
        </button>
      </main>
    </div>
  );
}

export function SavedScenariosScreen() {
  const {
    savedScenarios,
    openScenario,
    renameScenario,
    deleteScenario,
    resetSampleScenarios,
    navigate,
  } = useAutokiraStore();
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="space-y-4">
      <AkTopBar
        kicker="YOUR GARAGE"
        showBack
        rightSlot={
          savedScenarios.length > 0 ? (
            <button
              type="button"
              onClick={() => setIsEditing((v) => !v)}
              className="inline-flex min-h-[36px] items-center rounded-full border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] px-3.5 text-xs font-bold text-[var(--text-primary)] cursor-pointer"
            >
              {isEditing ? 'Done' : 'Edit'}
            </button>
          ) : null
        }
      />

      <main className="space-y-4 px-5">
        <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
          Saved scenarios
        </h1>

        {savedScenarios.length === 0 ? (
          <section className="rounded-[24px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-6 text-center space-y-3">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[var(--bg-soft)] text-[var(--brand-green)]">
              <Layers size={22} strokeWidth={1.75} />
            </div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">No car estimates yet</h2>
            <p className="text-xs leading-5 text-[var(--text-secondary)]">
              Add a car to see your monthly payment, running costs and what you can afford.
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => navigate('find-step-1')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--bg-inverse)] px-5 text-xs font-bold text-[var(--text-inverse)] cursor-pointer"
              >
                <span>Find my car</span>
                <ArrowRight size={15} />
              </button>
              <button
                type="button"
                onClick={resetSampleScenarios}
                className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--stroke-subtle)] bg-[var(--bg-canvas)] px-4 text-xs font-bold text-[var(--text-primary)] cursor-pointer"
              >
                Restore samples
              </button>
            </div>
          </section>
        ) : (
          <div className="space-y-3">
            {savedScenarios.map((scen) => (
              <div
                key={scen.id}
                className="w-full rounded-[24px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <AkBadge tone="soft">{scen.label}</AkBadge>
                  {isEditing ? (
                    <button
                      type="button"
                      onClick={() => deleteScenario(scen.id)}
                      aria-label={`Delete ${scen.title}`}
                      className="inline-flex min-h-[32px] items-center gap-1 rounded-full bg-[var(--bg-danger-soft)] px-2.5 text-xs font-bold text-[var(--text-danger)] cursor-pointer"
                    >
                      <Trash2 size={13} strokeWidth={2} />
                      <span>Remove</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openScenario(scen)}
                      className="text-xs font-bold text-[var(--brand-green)] hover:underline cursor-pointer"
                    >
                      Open
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <label className="block space-y-1">
                    <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                      Scenario name
                    </span>
                    <input
                      type="text"
                      value={scen.title}
                      onChange={(e) => renameScenario(scen.id, e.target.value)}
                      className="w-full min-h-[38px] rounded-[12px] border border-[var(--stroke-subtle)] bg-[var(--bg-canvas)] px-3 text-sm font-bold text-[var(--text-primary)]"
                    />
                  </label>
                ) : (
                  <button
                    type="button"
                    onClick={() => openScenario(scen)}
                    className="w-full text-left space-y-3 cursor-pointer"
                  >
                    <div>
                      <div className="text-base font-bold text-[var(--text-primary)]">
                        {scen.title}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)]">{scen.subtitle}</div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 rounded-[16px] bg-[var(--bg-canvas)] p-3">
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                          PER MONTH
                        </div>
                        <div className="mt-0.5 tabular-nums text-base font-extrabold text-[var(--brand-green)]">
                          {formatRm(scen.monthlyCostRm)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                          5-YEAR COST
                        </div>
                        <div
                          className={`mt-0.5 tabular-nums text-base font-extrabold ${
                            scen.fiveYearCostRm === null
                              ? 'text-xs font-semibold text-[var(--text-muted)] leading-6'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {scen.fiveYearCostRm === null
                            ? 'Not calculated yet'
                            : formatRm(scen.fiveYearCostRm)}
                        </div>
                      </div>
                    </div>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        <p className="text-xs text-[var(--text-muted)] px-1">
          Saved locally on this device. Tap any scenario to reopen it.
        </p>

        <button
          type="button"
          onClick={() => navigate('compare')}
          className="flex w-full min-h-[52px] items-center justify-center gap-2 rounded-full bg-[var(--bg-inverse)] px-6 text-sm font-bold text-[var(--text-inverse)] cursor-pointer"
        >
          <GitCompareArrows size={17} strokeWidth={2} />
          <span>Compare saved scenarios</span>
        </button>
      </main>
    </div>
  );
}
