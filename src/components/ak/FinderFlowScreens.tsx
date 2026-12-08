import {
  ArrowRight,
  Bookmark,
  Calculator,
  Car,
  Fuel,
  Info,
  ShieldCheck,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import { AUTOKIRA_CARS, findCatalogCar } from '../../data/autokiraCatalog';
import { useAutokiraStore, useOwnershipParams } from '../../stores/autokira.store';
import {
  calculateTnbBill,
} from '../../utils/tnbTariff';
import {
  calculateTrueMonthlyCost,
  DailyDistanceOption,
  matchCarsForFinder,
  monthlyKmForDailyDistance,
  PassengerOption,
} from '../../utils/ownershipMath';
import { AkBadge, AkTopBar, formatRm } from './AkPrimitives';

export function FindCarStep1Screen() {
  const { finderBudgetRm, setFinderBudgetRm, navigate } = useAutokiraStore();

  return (
    <div className="space-y-4">
      <AkTopBar kicker="Step 1 of 2" showBack />

      <main className="space-y-4 px-5">
        <div className="space-y-2">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="h-1.5 flex-1 rounded-full bg-[var(--brand-green)]" />
            <span className="h-1.5 flex-1 rounded-full bg-[var(--bg-soft)]" />
          </div>
          <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
            What monthly payment feels comfortable?
          </h1>
          <p className="text-sm font-medium leading-5 text-[var(--text-secondary)]">
            Think about the loan plus fuel, insurance and service. We will show the real cost next.
          </p>
        </div>

        <section className="space-y-4 rounded-[24px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--text-secondary)]">
            MONTHLY BUDGET
          </div>
          <div className="tabular-nums text-[36px] font-extrabold leading-none text-[var(--text-primary)]">
            {formatRm(finderBudgetRm)}
          </div>

          <div className="space-y-2 pt-1">
            <input
              type="range"
              min={500}
              max={3000}
              step={50}
              value={finderBudgetRm}
              aria-label="Monthly budget in RM"
              onChange={(e) => setFinderBudgetRm(Number(e.target.value))}
              className="ak-slider"
            />
            <div className="flex justify-between text-xs font-medium text-[var(--text-muted)] tabular-nums">
              <span>RM 500</span>
              <span>RM 3,000</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {[900, 1200, 1500, 2000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setFinderBudgetRm(preset)}
                className={`min-h-[36px] rounded-full px-3.5 text-xs font-bold transition-colors cursor-pointer ${
                  finderBudgetRm === preset
                    ? 'bg-[var(--bg-inverse)] text-[var(--text-inverse)]'
                    : 'bg-[var(--bg-soft)] text-[var(--text-primary)]'
                }`}
              >
                {formatRm(preset)}
              </button>
            ))}
          </div>
        </section>

        <div className="flex items-start gap-3 rounded-[20px] bg-[var(--bg-soft)] p-4 text-sm text-[var(--text-primary)]">
          <Info size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-[var(--brand-green)]" />
          <p className="leading-5 text-[var(--text-secondary)]">
            Many first-time buyers forget fuel, insurance and service. We include them for you.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('find-step-2')}
          className="flex w-full min-h-[52px] items-center justify-center gap-2 rounded-full bg-[var(--bg-inverse)] px-6 text-base font-bold text-[var(--text-inverse)] hover:opacity-95 transition cursor-pointer"
        >
          <span>Continue</span>
          <ArrowRight size={18} strokeWidth={2} />
        </button>
      </main>
    </div>
  );
}

export function FindCarStep2Screen() {
  const { dailyDistance, setDailyDistance, passengers, setPassengers, setMonthlyKm, navigate } =
    useAutokiraStore();

  const distanceOptions: { id: DailyDistanceOption; title: string; subtitle: string }[] = [
    { id: 'under_30', title: 'Under 30 km', subtitle: 'Short city trips' },
    { id: '30_to_60', title: '30 to 60 km', subtitle: 'Daily commute to work' },
    { id: 'over_60', title: 'Over 60 km', subtitle: 'Highway and long trips' },
  ];

  const passengerOptions: { id: PassengerOption; label: string }[] = [
    { id: 'solo_couple', label: 'Just me or partner' },
    { id: 'family_kids', label: 'Small family' },
    { id: 'frequent_passengers', label: '5+ passengers' },
  ];

  return (
    <div className="space-y-4">
      <AkTopBar kicker="Step 2 of 2" showBack />

      <main className="space-y-4 px-5">
        <div className="space-y-2">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="h-1.5 flex-1 rounded-full bg-[var(--brand-green)]" />
            <span className="h-1.5 flex-1 rounded-full bg-[var(--brand-green)]" />
          </div>
          <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
            How will you drive?
          </h1>
          <p className="text-sm font-medium leading-5 text-[var(--text-secondary)]">
            This tells us how much fuel and space you really need.
          </p>
        </div>

        <section className="space-y-2.5">
          <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--text-secondary)]">
            DAILY DISTANCE
          </div>
          <div className="space-y-2.5">
            {distanceOptions.map((opt) => {
              const active = dailyDistance === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDailyDistance(opt.id)}
                  className={`flex w-full items-center justify-between rounded-[20px] border p-4 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--brand-green)] bg-[var(--bg-soft)]'
                      : 'border-[var(--stroke-subtle)] bg-[var(--bg-surface)]'
                  }`}
                >
                  <div>
                    <div className="text-[15px] font-bold text-[var(--text-primary)]">
                      {opt.title}
                    </div>
                    <div className="text-xs font-medium text-[var(--text-secondary)]">
                      {opt.subtitle}
                    </div>
                  </div>
                  <span
                    className={`size-5 rounded-full border-2 flex items-center justify-center ${
                      active ? 'border-[var(--brand-green)]' : 'border-[var(--stroke-subtle)]'
                    }`}
                  >
                    {active && <span className="size-2.5 rounded-full bg-[var(--brand-green)]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-2.5">
          <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--text-secondary)]">
            WHO RIDES WITH YOU?
          </div>
          <div className="flex flex-wrap gap-2">
            {passengerOptions.map((opt) => {
              const active = passengers === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPassengers(opt.id)}
                  className={`min-h-[40px] rounded-full px-4 text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--bg-inverse)] text-[var(--text-inverse)]'
                      : 'border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        <div className="flex items-start gap-3 rounded-[20px] bg-[var(--bg-soft)] p-4 text-sm">
          <Info size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-[var(--brand-green)]" />
          <p className="leading-5 text-[var(--text-secondary)]">
            Longer daily distances make fuel or charging the biggest part of your monthly cost.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            // Carry the answer into every later screen so the numbers stay identical.
            setMonthlyKm(monthlyKmForDailyDistance(dailyDistance));
            navigate('matches');
          }}
          className="flex w-full min-h-[52px] items-center justify-center gap-2 rounded-full bg-[var(--bg-inverse)] px-6 text-base font-bold text-[var(--text-inverse)] hover:opacity-95 transition cursor-pointer"
        >
          <span>See my matches</span>
          <ArrowRight size={18} strokeWidth={2} />
        </button>
      </main>
    </div>
  );
}

export function YourMatchesScreen() {
  const { finderBudgetRm, dailyDistance, passengers, navigate, selectCar } = useAutokiraStore();
  const params = useOwnershipParams();
  const matches = matchCarsForFinder(
    AUTOKIRA_CARS,
    finderBudgetRm,
    dailyDistance,
    passengers,
    params
  );
  const fitCount = matches.filter((m) => m.withinBudget).length;
  const headline =
    fitCount === matches.length
      ? `${matches.length} cars that fit you`
      : fitCount === 0
      ? `Nothing fits ${formatRm(finderBudgetRm)} yet`
      : `${fitCount} of ${matches.length} fit your budget`;

  return (
    <div className="space-y-4">
      <AkTopBar
        kicker="YOUR MATCHES"
        showBack
        rightSlot={
          <button
            type="button"
            onClick={() => navigate('find-step-1')}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-bold text-[var(--text-primary)] cursor-pointer"
          >
            <SlidersHorizontal size={14} strokeWidth={1.75} />
            <span>Edit answers</span>
          </button>
        }
      />

      <main className="space-y-4 px-5">
        <div className="space-y-1">
          <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
            {headline}
          </h1>
          <p className="text-sm font-medium text-[var(--text-secondary)]">
            {fitCount === 0
              ? `These are the closest to your ${formatRm(finderBudgetRm)}/month all-in budget.`
              : `Based on ${formatRm(finderBudgetRm)}/month all-in budget.`}
          </p>
        </div>

        {fitCount === 0 && (
          <button
            type="button"
            onClick={() => navigate('find-step-1')}
            className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-full bg-[var(--bg-warn-soft)] px-5 text-sm font-bold text-[var(--text-warn)] cursor-pointer"
          >
            <SlidersHorizontal size={16} strokeWidth={1.75} />
            <span>Change my budget</span>
          </button>
        )}

        <div className="space-y-3 md:grid md:grid-cols-2 md:gap-3 md:space-y-0">
          {matches.map(({ car, breakdown, withinBudget }) => (
            <article
              key={car.id}
              className="rounded-[24px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[var(--text-primary)]">{car.name}</h2>
                  <p className="text-xs font-medium text-[var(--text-secondary)]">
                    Sample price from {formatRm(car.priceRm)}
                  </p>
                </div>
                <AkBadge tone={withinBudget ? 'soft' : 'warn'}>
                  {withinBudget ? 'Fits budget' : 'Over budget'}
                </AkBadge>
              </div>

              <div className="flex items-baseline justify-between rounded-[16px] bg-[var(--bg-canvas)] px-4 py-3">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Est. total per month
                </span>
                <span className="tabular-nums text-xl font-extrabold text-[var(--brand-green)]">
                  {formatRm(breakdown.totalMonthlyRm)}
                </span>
              </div>

              <p className="text-sm leading-5 text-[var(--text-secondary)]">{car.matchSummary}</p>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => selectCar(car.id, 'car-detail')}
                  className="flex-1 min-h-[42px] rounded-full border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-soft)] cursor-pointer"
                >
                  About this car
                </button>
                <button
                  type="button"
                  onClick={() => selectCar(car.id, 'true-monthly-cost')}
                  className="flex-1 min-h-[42px] rounded-full bg-[var(--bg-inverse)] text-xs font-bold text-[var(--text-inverse)] hover:opacity-95 cursor-pointer"
                >
                  True monthly cost
                </button>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}

export function CarDetailScreen() {
  const { selectedCarId, savedCarIds, toggleSaveCar, monthlyKm, homeBaselineKwh, navigate } =
    useAutokiraStore();
  const params = useOwnershipParams();

  const car = findCatalogCar(selectedCarId);
  const isSaved = savedCarIds.includes(car.id);
  const breakdown = calculateTrueMonthlyCost(car, params);

  return (
    <div className="space-y-4">
      <AkTopBar
        kicker={car.brand}
        showBack
        rightSlot={
          <button
            type="button"
            onClick={() => toggleSaveCar(car.id)}
            aria-label={isSaved ? 'Remove from saved cars' : 'Save car'}
            className={`inline-flex size-10 items-center justify-center rounded-full border transition-colors cursor-pointer ${
              isSaved
                ? 'border-[var(--brand-green)] bg-[var(--bg-soft)] text-[var(--brand-green)]'
                : 'border-[var(--stroke-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
            }`}
          >
            <Bookmark size={18} strokeWidth={1.75} fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        }
      />

      <main className="space-y-4 px-5">
        <div className="space-y-1">
          <h1 className="text-[28px] font-extrabold leading-[34px] text-[var(--text-primary)]">
            {car.name}
          </h1>
          <p className="text-sm font-medium text-[var(--text-secondary)]">
            Sample price {formatRm(car.priceRm)} on the road
          </p>
        </div>

        <section className="rounded-[24px] bg-[var(--bg-inverse)] p-5 text-[var(--text-inverse)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-[0.06em] text-white/75">
              EST. TRUE MONTHLY COST
            </span>
            <AkBadge tone="accent">{car.powertrain.toUpperCase()}</AkBadge>
          </div>
          <div className="tabular-nums text-[34px] font-extrabold leading-none">
            {formatRm(breakdown.totalMonthlyRm)}
            <span className="text-sm font-medium text-white/75"> / month</span>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => navigate('true-monthly-cost')}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-[var(--bg-accent)] px-3 text-xs font-bold text-[var(--text-on-accent)] cursor-pointer"
            >
              <Calculator size={15} strokeWidth={2} />
              <span>Cost breakdown</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('affordability-check')}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-white/15 px-3 text-xs font-bold text-white cursor-pointer"
            >
              <span>Affordability check</span>
            </button>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">In plain words</h2>

          <div className="space-y-2.5">
            <div className="flex items-start gap-3 rounded-[20px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-soft)] text-[var(--brand-green)]">
                <Car size={18} strokeWidth={1.75} />
              </div>
              <div className="space-y-0.5">
                <div className="text-[15px] font-bold text-[var(--text-primary)]">
                  {car.powertrainSummary}
                </div>
                <p className="text-sm leading-5 text-[var(--text-secondary)]">
                  {car.powertrainDetail}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-[20px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-soft)] text-[var(--brand-green)]">
                {car.powertrain === 'ev' ? (
                  <Zap size={18} strokeWidth={1.75} />
                ) : (
                  <Fuel size={18} strokeWidth={1.75} />
                )}
              </div>
              <div className="space-y-0.5">
                <div className="text-[15px] font-bold text-[var(--text-primary)]">
                  {car.efficiencyDetail}
                </div>
                <p className="text-sm leading-5 text-[var(--text-secondary)]">
                  Roughly {formatRm(breakdown.energyRm)} a month at {monthlyKm.toLocaleString()} km.
                  {car.powertrain === 'ev'
                    ? ` That is how much your TNB bill goes up, from about ${formatRm(
                        calculateTnbBill(homeBaselineKwh).totalAmount
                      )} today.`
                    : ' Sample figure.'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-[20px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-soft)] text-[var(--brand-green)]">
                <ShieldCheck size={18} strokeWidth={1.75} />
              </div>
              <div className="space-y-0.5">
                <div className="text-[15px] font-bold text-[var(--text-primary)]">
                  Safety &amp; ownership note
                </div>
                <p className="text-sm leading-5 text-[var(--text-secondary)]">{car.safetyNote}</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
