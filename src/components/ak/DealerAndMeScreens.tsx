import { useState } from 'react';
import {
  Check,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Calculator,
  AlertTriangle,
  Pencil,
} from 'lucide-react';
import {
  ALL_CATALOG_CARS,
  DEALER_CHECKLIST_SECTIONS,
} from '../../data/autokiraCatalog';
import { useAutokiraStore } from '../../stores/autokira.store';
import { calculateTrueMonthlyCost, DEFAULT_OWNERSHIP_PARAMS } from '../../utils/ownershipMath';
import { AkBadge, AkTopBar, formatRm } from './AkPrimitives';

export function DealerChecklistScreen() {
  const { checkedIds, toggleChecklistItem } = useAutokiraStore();
  const totalItems = DEALER_CHECKLIST_SECTIONS.reduce((sum, s) => sum + s.items.length, 0);
  const doneCount = checkedIds.length;
  const pct = totalItems > 0 ? Math.round((doneCount / totalItems) * 100) : 0;

  return (
    <div className="space-y-4">
      <AkTopBar kicker="BEFORE YOU SIGN" showBack showModeToggle />

      <main className="space-y-4 px-5">
        <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
          Dealer checklist
        </h1>

        <section className="rounded-[20px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5">
          <div className="flex items-center justify-between text-sm font-bold">
            <span className="text-[var(--text-primary)]">
              {doneCount} of {totalItems} done
            </span>
            <span className="tabular-nums text-[var(--brand-green)]">{pct}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-soft)]">
            <div
              className="h-full rounded-full bg-[var(--brand-green)] transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </section>

        <div className="space-y-4">
          {DEALER_CHECKLIST_SECTIONS.map((section) => (
            <section key={section.id} className="space-y-2">
              <h2 className="text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--text-secondary)]">
                {section.title}
              </h2>
              <div className="space-y-2">
                {section.items.map((item) => {
                  const checked = checkedIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => toggleChecklistItem(item.id)}
                      className="flex w-full min-h-[52px] items-center gap-3 rounded-[18px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-left transition-colors hover:bg-[var(--bg-soft)]/50 cursor-pointer"
                    >
                      <span
                        className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                          checked
                            ? 'border-[var(--brand-green)] bg-[var(--brand-green)] text-white'
                            : 'border-[var(--stroke-subtle)] bg-transparent'
                        }`}
                      >
                        {checked && <Check size={14} strokeWidth={2.5} />}
                      </span>
                      <span
                        className={`text-sm font-medium leading-5 ${
                          checked
                            ? 'line-through text-[var(--text-muted)]'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}

export function QuoteCheckScreen() {
  const { quoteItems, updateQuoteAmount } = useAutokiraStore();

  const flaggedItems = quoteItems.filter((q) => q.status !== 'ok');
  const optionalTotal = quoteItems
    .filter((q) => q.status === 'optional' || q.id === 'q-processing')
    .reduce((sum, q) => sum + q.amountRm, 0);

  return (
    <div className="space-y-4">
      <AkTopBar kicker="QUOTE CHECK" showBack showModeToggle />

      <main className="space-y-4 px-5">
        <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
          Is this quote fair?
        </h1>

        <section className="flex items-start gap-3 rounded-[22px] bg-[var(--bg-warn-soft)] p-4 text-[var(--text-warn)]">
          <AlertTriangle size={20} strokeWidth={1.75} className="mt-0.5 shrink-0" />
          <div className="space-y-0.5">
            <div className="text-sm font-bold">{flaggedItems.length} items to ask about</div>
            <p className="text-xs leading-5 opacity-90">
              Up to {formatRm(optionalTotal)} may be optional add-ons or fees you can question or
              decline.
            </p>
          </div>
        </section>

        <section className="space-y-2.5">
          {quoteItems.map((item) => {
            const tone =
              item.status === 'ok' ? 'soft' : item.status === 'check' ? 'warn' : 'danger';
            const badgeLabel =
              item.status === 'ok' ? 'Fair' : item.status === 'check' ? 'Ask' : 'Optional';

            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-[20px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[var(--text-primary)]">
                      {item.title}
                    </span>
                    <AkBadge tone={tone}>{badgeLabel}</AkBadge>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{item.note}</p>
                </div>

                <label className="shrink-0">
                  <span className="sr-only">{item.title} amount in RM</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={100}
                    value={item.amountRm}
                    onChange={(e) =>
                      updateQuoteAmount(item.id, Math.max(0, Number(e.target.value) || 0))
                    }
                    className="w-24 min-h-[38px] rounded-[12px] border border-[var(--stroke-subtle)] bg-[var(--bg-canvas)] px-2.5 text-right tabular-nums text-sm font-bold text-[var(--text-primary)]"
                  />
                </label>
              </div>
            );
          })}
        </section>

        <p className="text-xs text-[var(--text-muted)] px-1">
          Sample data for reference. Tap any amount to test your own dealer quote.
        </p>
      </main>
    </div>
  );
}

export function MeScreen() {
  const {
    profileName,
    profileRole,
    setProfileName,
    savedCarIds,
    checkedIds,
    finderBudgetRm,
    downPaymentRm,
    tenureYears,
    flatInterestRatePct,
    monthlyKm,
    homeBaselineKwh,
    selectCar,
    navigate,
  } = useAutokiraStore();
  const [editingName, setEditingName] = useState(false);

  const totalChecklist = DEALER_CHECKLIST_SECTIONS.reduce((sum, s) => sum + s.items.length, 0);
  const savedCars = ALL_CATALOG_CARS.filter((c) => savedCarIds.includes(c.id));
  const initial = profileName.trim()[0]?.toUpperCase() || 'A';

  return (
    <div className="space-y-4">
      <AkTopBar kicker="YOUR SPACE" showModeToggle />

      <main className="space-y-5 px-5">
        <h1 className="text-[26px] font-extrabold leading-[32px] text-[var(--text-primary)]">
          Me
        </h1>

        <section className="flex items-center justify-between gap-3 rounded-[24px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[var(--bg-inverse)] text-lg font-extrabold text-[var(--bg-accent)]">
              {initial}
            </div>
            <div className="min-w-0 flex-1">
              {editingName ? (
                <input
                  type="text"
                  autoFocus
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  onBlur={() => setEditingName(false)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setEditingName(false);
                  }}
                  aria-label="Your name"
                  className="w-full rounded-lg border border-[var(--brand-green)] bg-[var(--bg-canvas)] px-2.5 py-1 text-sm font-bold text-[var(--text-primary)]"
                />
              ) : (
                <div className="truncate text-base font-bold text-[var(--text-primary)]">
                  {profileName || 'AutoKira Driver'}
                </div>
              )}
              <div className="text-xs font-medium text-[var(--text-secondary)]">
                {profileRole}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEditingName((v) => !v)}
            aria-label={editingName ? 'Save profile name' : 'Edit profile name'}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--bg-soft)] text-[var(--brand-green)] cursor-pointer"
          >
            {editingName ? <Check size={16} strokeWidth={2} /> : <Pencil size={15} strokeWidth={1.75} />}
          </button>
        </section>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-[18px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-3 text-center">
            <div className="tabular-nums text-lg font-extrabold text-[var(--text-primary)]">
              {savedCars.length}
            </div>
            <div className="text-[11px] font-medium text-[var(--text-secondary)]">Saved cars</div>
          </div>
          <div className="rounded-[18px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-3 text-center">
            <div className="tabular-nums text-lg font-extrabold text-[var(--text-primary)]">
              {checkedIds.length} of {totalChecklist}
            </div>
            <div className="text-[11px] font-medium text-[var(--text-secondary)]">
              Checklist done
            </div>
          </div>
          <div className="rounded-[18px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-3 text-center">
            <div className="tabular-nums text-sm font-extrabold text-[var(--brand-green)] leading-7">
              {formatRm(finderBudgetRm)}
            </div>
            <div className="text-[11px] font-medium text-[var(--text-secondary)]">
              Monthly budget
            </div>
          </div>
        </div>

        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--text-primary)]">Saved cars</h2>
            <button
              type="button"
              onClick={() => navigate('saved-scenarios')}
              className="text-xs font-bold text-[var(--brand-green)] hover:underline cursor-pointer"
            >
              See all
            </button>
          </div>
          {savedCars.length === 0 ? (
            <div className="rounded-[20px] border border-dashed border-[var(--stroke-subtle)] p-4 text-xs text-[var(--text-secondary)]">
              No saved cars yet. Bookmark any car from Car detail.
            </div>
          ) : (
            <div className="space-y-2">
              {savedCars.map((car) => {
                const cost = calculateTrueMonthlyCost(car, {
                  ...DEFAULT_OWNERSHIP_PARAMS,
                  downPaymentRm,
                  tenureYears,
                  flatInterestRatePct,
                  monthlyKm,
                  homeBaselineKwh,
                });
                const isGreatFit = cost.totalMonthlyRm <= finderBudgetRm;
                return (
                  <button
                    key={car.id}
                    type="button"
                    onClick={() => selectCar(car.id, 'car-detail')}
                    className="flex w-full items-center justify-between gap-3 rounded-[20px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4 text-left hover:border-[var(--brand-green)] transition-colors cursor-pointer"
                  >
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-[var(--text-primary)]">{car.name}</div>
                      <AkBadge tone={isGreatFit ? 'soft' : 'warn'}>
                        {isGreatFit ? 'Great fit' : 'Above budget'}
                      </AkBadge>
                    </div>
                    <div className="text-right">
                      <div className="tabular-nums text-base font-extrabold text-[var(--brand-green)]">
                        {formatRm(cost.totalMonthlyRm)}
                      </div>
                      <div className="text-[11px] text-[var(--text-secondary)]">per month</div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className="space-y-2.5">
          <h2 className="text-base font-bold text-[var(--text-primary)]">My tools</h2>
          <div className="divide-y divide-[var(--stroke-subtle)] rounded-[22px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] overflow-hidden">
            {[
              {
                label: 'Dealer checklist',
                meta: `${checkedIds.length} of ${totalChecklist} done`,
                icon: <ClipboardCheck size={18} strokeWidth={1.75} />,
                screen: 'dealer-checklist' as const,
              },
              {
                label: 'Quote check',
                meta: 'Spot extra add-ons',
                icon: <FileText size={18} strokeWidth={1.75} />,
                screen: 'quote-check' as const,
              },
              {
                label: 'What can I afford',
                meta: `Budget ${formatRm(finderBudgetRm)} / month`,
                icon: <Calculator size={18} strokeWidth={1.75} />,
                screen: 'what-can-i-afford' as const,
              },
            ].map((tool) => (
              <button
                key={tool.label}
                type="button"
                onClick={() => navigate(tool.screen)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[var(--bg-soft)]/50 cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-full bg-[var(--bg-soft)] text-[var(--brand-green)]">
                    {tool.icon}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[var(--text-primary)]">{tool.label}</div>
                    <div className="text-xs text-[var(--text-secondary)]">{tool.meta}</div>
                  </div>
                </div>
                <ChevronRight size={18} strokeWidth={1.75} className="text-[var(--text-muted)]" />
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
