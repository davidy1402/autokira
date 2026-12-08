import { useState } from 'react';
import { Check, Copy, MessageSquareQuote, Plus, Share2, X } from 'lucide-react';
import { ALL_CATALOG_CARS, AUTOKIRA_CARS, findCatalogCar } from '../../data/autokiraCatalog';
import { useAutokiraStore } from '../../stores/autokira.store';
import {
  calculateFiveYearEconomicCost,
  calculateTrueMonthlyCost,
  DEFAULT_OWNERSHIP_PARAMS,
} from '../../utils/ownershipMath';
import { AkBadge, AkTopBar, formatRm } from './AkPrimitives';

export function YourClientsScreen() {
  const { clients, selectClient, addClient } = useAutokiraStore();
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [budget, setBudget] = useState(1200);
  const [carId, setCarId] = useState(AUTOKIRA_CARS[0].id);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addClient(name, budget, carId);
    setName('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-4">
      <AkTopBar kicker="SALES MODE" showModeToggle />

      <main className="space-y-4 px-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
              Your clients
            </h1>
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              Tap a client to check budget fit or share a quote.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-full bg-[var(--bg-inverse)] px-3.5 text-xs font-bold text-[var(--text-inverse)] cursor-pointer"
          >
            {showAdd ? <X size={14} /> : <Plus size={14} />}
            <span>{showAdd ? 'Cancel' : 'Add client'}</span>
          </button>
        </div>

        {showAdd && (
          <form
            onSubmit={handleCreate}
            className="rounded-[22px] border border-[var(--brand-green)] bg-[var(--bg-surface)] p-4 space-y-3"
          >
            <div className="text-xs font-bold uppercase tracking-[0.06em] text-[var(--brand-green)]">
              New client
            </div>
            <input
              type="text"
              required
              placeholder="Client name (e.g. Siti Nurhaliza)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[40px] rounded-[12px] border border-[var(--stroke-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  Budget (RM/mo)
                </span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={500}
                  step={100}
                  value={budget}
                  onChange={(e) => setBudget(Math.max(500, Number(e.target.value) || 1200))}
                  className="w-full min-h-[40px] rounded-[12px] border border-[var(--stroke-subtle)] bg-[var(--bg-canvas)] px-3 text-sm font-bold text-[var(--text-primary)]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  Car interest
                </span>
                <select
                  value={carId}
                  onChange={(e) => setCarId(e.target.value)}
                  className="w-full min-h-[40px] rounded-[12px] border border-[var(--stroke-subtle)] bg-[var(--bg-canvas)] px-2 text-xs font-bold text-[var(--text-primary)]"
                >
                  {ALL_CATALOG_CARS.slice(0, 20).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.shortName}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <button
              type="submit"
              className="w-full min-h-[42px] rounded-full bg-[var(--bg-inverse)] text-xs font-bold text-[var(--text-inverse)] cursor-pointer"
            >
              Save client
            </button>
          </form>
        )}

        <div className="space-y-3">
          {clients.map((client) => {
            const carNames = client.carIds
              .map((id) => findCatalogCar(id).shortName)
              .filter(Boolean)
              .join(', ');

            return (
              <article
                key={client.id}
                className="rounded-[24px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[var(--bg-soft)] text-sm font-extrabold text-[var(--brand-green)]">
                    {client.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base font-bold text-[var(--text-primary)]">{client.name}</h2>
                    <div className="text-xs font-semibold text-[var(--brand-green)]">{carNames}</div>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      Budget {formatRm(client.monthlyBudgetRm)} / month. {client.note}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => selectClient(client.id, 'budget-fit')}
                    className="flex-1 min-h-[40px] rounded-full border border-[var(--stroke-subtle)] bg-[var(--bg-canvas)] text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-soft)] cursor-pointer"
                  >
                    Budget fit
                  </button>
                  <button
                    type="button"
                    onClick={() => selectClient(client.id, 'share-client')}
                    className="flex-1 min-h-[40px] rounded-full bg-[var(--bg-inverse)] text-xs font-bold text-[var(--text-inverse)] hover:opacity-95 cursor-pointer"
                  >
                    Share quote
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}

export function BudgetFitScreen() {
  const {
    clients,
    activeClientId,
    selectedCarId,
    selectCar,
    tenureYears,
    flatInterestRatePct,
    monthlyKm,
    homeBaselineKwh,
    navigate,
  } = useAutokiraStore();

  const client = clients.find((c) => c.id === activeClientId) ?? clients[0];
  const car = findCatalogCar(selectedCarId);
  const depositRm = Math.round(car.priceRm * 0.1);

  const breakdown = calculateTrueMonthlyCost(car, {
    ...DEFAULT_OWNERSHIP_PARAMS,
    downPaymentRm: depositRm,
    tenureYears,
    flatInterestRatePct,
    monthlyKm,
    homeBaselineKwh,
  });

  const delta = client.monthlyBudgetRm - breakdown.totalMonthlyRm;
  const underBudget = delta >= 0;

  return (
    <div className="space-y-4">
      <AkTopBar kicker="SALES MODE" showBack showModeToggle />

      <main className="space-y-4 px-5">
        <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
          Does this quote fit?
        </h1>

        <section className="flex items-center gap-3 rounded-[20px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--bg-soft)] text-xs font-extrabold text-[var(--brand-green)]">
            {client.initials}
          </div>
          <div>
            <div className="text-sm font-bold text-[var(--text-primary)]">{client.name}</div>
            <div className="text-xs text-[var(--text-secondary)]">
              Budget {formatRm(client.monthlyBudgetRm)} / month
            </div>
          </div>
        </section>

        <select
          aria-label="Choose vehicle for client"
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

        <section className="rounded-[24px] bg-[var(--bg-inverse)] p-5 text-[var(--text-inverse)] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--bg-accent)]">
              EST. MONTHLY TOTAL
            </span>
            <AkBadge tone={underBudget ? 'accent' : 'danger'}>
              {underBudget
                ? `${formatRm(delta)} under budget`
                : `${formatRm(Math.abs(delta))} over budget`}
            </AkBadge>
          </div>
          <div className="tabular-nums text-[36px] font-extrabold leading-none">
            {formatRm(breakdown.totalMonthlyRm)}
          </div>
          <p className="text-xs text-white/80">
            Sample estimate, {tenureYears}-year loan with 10% deposit.
          </p>
        </section>

        <section className="rounded-[22px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--stroke-subtle)]">
          <div className="flex justify-between px-4 py-3 text-sm">
            <span className="text-[var(--text-secondary)]">Car price</span>
            <span className="tabular-nums font-bold text-[var(--text-primary)]">
              {formatRm(car.priceRm)}
            </span>
          </div>
          <div className="flex justify-between px-4 py-3 text-sm">
            <span className="text-[var(--text-secondary)]">Deposit (10%)</span>
            <span className="tabular-nums font-bold text-[var(--text-primary)]">
              {formatRm(depositRm)}
            </span>
          </div>
          <div className="flex justify-between px-4 py-3 text-sm">
            <span className="text-[var(--text-secondary)]">Loan length</span>
            <span className="tabular-nums font-bold text-[var(--text-primary)]">
              {tenureYears} years
            </span>
          </div>
        </section>

        <section className="rounded-[20px] bg-[var(--bg-soft)] p-4 space-y-1.5">
          <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--brand-green)]">
            IF CLIENT WANTS MORE ROOM
          </div>
          <p className="text-xs leading-5 text-[var(--text-secondary)]">
            Add RM 5,000 deposit: about RM 54 less a month. Or try Perodua Myvi 1.5 for lower
            monthly running cost.
          </p>
        </section>

        <button
          type="button"
          onClick={() => navigate('share-client')}
          className="flex w-full min-h-[52px] items-center justify-center gap-2 rounded-full bg-[var(--bg-inverse)] px-6 text-sm font-bold text-[var(--text-inverse)] cursor-pointer"
        >
          <Share2 size={16} strokeWidth={2} />
          <span>Share with client</span>
        </button>
      </main>
    </div>
  );
}

export function ShareWithClientScreen() {
  const {
    clients,
    activeClientId,
    selectedCarId,
    tenureYears,
    flatInterestRatePct,
    monthlyKm,
    homeBaselineKwh,
  } = useAutokiraStore();
  const [copied, setCopied] = useState(false);

  const client = clients.find((c) => c.id === activeClientId) ?? clients[0];
  const car = findCatalogCar(selectedCarId);
  const depositRm = Math.round(car.priceRm * 0.1);

  const breakdown = calculateTrueMonthlyCost(car, {
    ...DEFAULT_OWNERSHIP_PARAMS,
    downPaymentRm: depositRm,
    tenureYears,
    flatInterestRatePct,
    monthlyKm,
    homeBaselineKwh,
  });

  const fiveYear = calculateFiveYearEconomicCost(
    car,
    {
      ...DEFAULT_OWNERSHIP_PARAMS,
      downPaymentRm: depositRm,
      tenureYears,
      flatInterestRatePct,
      monthlyKm,
      homeBaselineKwh,
    },
    Math.round(car.priceRm * 0.5)
  );

  const handleCopy = async () => {
    const summary = [
      `AutoKira Estimate for ${client.name}`,
      `Car: ${car.name} (${formatRm(car.priceRm)})`,
      `All costs per month: ${formatRm(breakdown.totalMonthlyRm)}`,
      `5-year cost to own (incl. resale loss): ${formatRm(fiveYear.fiveYearCostRm)}`,
      `Down payment: ${formatRm(depositRm)} · Loan tenure: ${tenureYears} years`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-4">
      <AkTopBar kicker="SALES MODE" showBack showModeToggle />

      <main className="space-y-4 px-5">
        <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
          Share with your client
        </h1>

        <section className="rounded-[26px] bg-[var(--bg-inverse)] p-5 text-[var(--text-inverse)] space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--bg-accent)]">
              AUTOKIRA
            </span>
            <span className="text-xs text-white/75">Sample quote</span>
          </div>

          <div>
            <div className="text-xl font-bold">{car.name}</div>
            <div className="text-xs text-white/80">Prepared for {client.name}</div>
          </div>

          <div className="rounded-[18px] bg-white/10 p-4">
            <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-white/75">
              ALL COSTS PER MONTH
            </div>
            <div className="mt-1 tabular-nums text-[32px] font-extrabold leading-none">
              {formatRm(breakdown.totalMonthlyRm)}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div>
              <div className="text-white/70">5-year cost</div>
              <div className="mt-0.5 tabular-nums font-bold">
                {formatRm(fiveYear.fiveYearCostRm)}
              </div>
            </div>
            <div>
              <div className="text-white/70">Down payment</div>
              <div className="mt-0.5 tabular-nums font-bold">{formatRm(depositRm)}</div>
            </div>
            <div>
              <div className="text-white/70">Loan tenure</div>
              <div className="mt-0.5 tabular-nums font-bold">{tenureYears} years</div>
            </div>
          </div>
        </section>

        <section className="rounded-[20px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
            <MessageSquareQuote size={17} strokeWidth={1.75} className="text-[var(--brand-green)]" />
            <span>Talking points for you</span>
          </div>
          <ul className="space-y-1.5 text-xs leading-5 text-[var(--text-secondary)]">
            <li>Lead with the total monthly cost, not the car price.</li>
            <li>Mention the 5 year total so there are no surprises.</li>
          </ul>
        </section>

        <button
          type="button"
          onClick={handleCopy}
          className="flex w-full min-h-[52px] items-center justify-center gap-2 rounded-full bg-[var(--bg-inverse)] px-6 text-sm font-bold text-[var(--text-inverse)] cursor-pointer"
        >
          {copied ? <Check size={17} strokeWidth={2} /> : <Copy size={17} strokeWidth={2} />}
          <span>{copied ? 'Copied quote summary' : 'Copy quote summary'}</span>
        </button>
      </main>
    </div>
  );
}
