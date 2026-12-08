import React from 'react';
import {
  ArrowLeft,
  Calculator,
  Compass,
  GitCompareArrows,
  Home,
  Moon,
  Search,
  Sun,
  User,
  X,
} from 'lucide-react';
import { AppScreen, BottomTab, useAutokiraStore } from '../../stores/autokira.store';
import { ALL_CATALOG_CARS } from '../../data/autokiraCatalog';
import { calculateTnbBill, estimateKwhFromTnbBill } from '../../utils/tnbTariff';

export function formatRm(amount: number): string {
  return `RM ${Math.round(amount).toLocaleString('en-MY')}`;
}

export function AkBadge({
  children,
  tone = 'soft',
  className = '',
}: {
  children: React.ReactNode;
  tone?: 'soft' | 'accent' | 'warn' | 'danger' | 'inverse';
  className?: string;
}) {
  const tones = {
    soft: 'bg-[var(--bg-soft)] text-[var(--brand-green)]',
    accent: 'bg-[var(--bg-accent)] text-[var(--text-on-accent)]',
    warn: 'bg-[var(--bg-warn-soft)] text-[var(--text-warn)]',
    danger: 'bg-[var(--bg-danger-soft)] text-[var(--text-danger)]',
    inverse: 'bg-[var(--bg-inverse)] text-[var(--text-inverse)]',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-[0.06em] uppercase ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function AkModeToggle() {
  const { mode, setMode } = useAutokiraStore();
  return (
    <div
      className="inline-flex items-center rounded-full bg-[var(--bg-soft)] p-1 border border-[var(--stroke-subtle)]"
      role="tablist"
      aria-label="App mode"
    >
      <button
        type="button"
        role="tab"
        aria-selected={mode === 'buyer'}
        onClick={() => setMode('buyer')}
        className={`min-h-[34px] rounded-full px-3.5 text-xs font-bold transition-colors cursor-pointer ${
          mode === 'buyer'
            ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        Buyer
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={mode === 'sales'}
        onClick={() => setMode('sales')}
        className={`min-h-[34px] rounded-full px-3.5 text-xs font-bold transition-colors cursor-pointer ${
          mode === 'sales'
            ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        Sales
      </button>
    </div>
  );
}

export function AkTopBar({
  kicker,
  showBack = false,
  showModeToggle = false,
  rightSlot,
}: {
  kicker?: string;
  showBack?: boolean;
  showModeToggle?: boolean;
  rightSlot?: React.ReactNode;
}) {
  const { goBack, theme, toggleTheme } = useAutokiraStore();
  // Tab roots and deep links have nowhere to go back to: hide the arrow instead of silently jumping Home.
  const canGoBack = useAutokiraStore((s) => s.history.length > 0);
  const handleBack = () => {
    // Every in-app step is a browser history entry, so let the browser pop it (keeps hardware Back in sync).
    if (typeof window !== 'undefined' && window.history.state?.akScreen) {
      window.history.back();
    } else {
      goBack();
    }
  };

  return (
    <header className="flex items-center justify-between gap-3 px-5 pt-2 pb-2">
      <div className="flex items-center gap-2.5 min-w-0">
        {showBack && canGoBack && (
          <button
            type="button"
            onClick={handleBack}
            aria-label="Go back"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface)] border border-[var(--stroke-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-soft)] transition-colors cursor-pointer"
          >
            <ArrowLeft size={20} strokeWidth={1.75} />
          </button>
        )}
        {kicker && (
          <span className="truncate text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--brand-green)]">
            {kicker}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {showModeToggle && <AkModeToggle />}
        {rightSlot}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex size-10 items-center justify-center rounded-full bg-[var(--bg-surface)] border border-[var(--stroke-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-soft)] transition-colors cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun size={18} strokeWidth={1.75} />
          ) : (
            <Moon size={18} strokeWidth={1.75} />
          )}
        </button>
      </div>
    </header>
  );
}

function getActiveTabForScreen(screen: AppScreen): BottomTab {
  if (screen === 'find-step-1' || screen === 'find-step-2' || screen === 'matches' || screen === 'car-detail') {
    return 'find';
  }
  if (
    screen === 'what-can-i-afford' ||
    screen === 'true-monthly-cost' ||
    screen === 'affordability-check' ||
    screen === 'go-deeper' ||
    screen === 'car-loan-setup' ||
    screen === 'driving-habits' ||
    screen === 'five-year-cost' ||
    screen === 'cash-or-loan' ||
    screen === 'loan-details' ||
    screen === 'what-if' ||
    screen === 'hidden-costs' ||
    screen === 'assumptions' ||
    screen === 'export-report'
  ) {
    return 'calculate';
  }
  if (screen === 'compare') {
    return 'compare';
  }
  if (
    screen === 'me' ||
    screen === 'dealer-checklist' ||
    screen === 'quote-check' ||
    screen === 'saved-scenarios'
  ) {
    return 'me';
  }
  return 'home';
}

export function AkBottomTabBar() {
  const { screen, switchTab } = useAutokiraStore();
  const activeTab = getActiveTabForScreen(screen);

  const tabs: { id: BottomTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home size={20} strokeWidth={1.75} /> },
    { id: 'find', label: 'Find', icon: <Compass size={20} strokeWidth={1.75} /> },
    { id: 'calculate', label: 'Calculate', icon: <Calculator size={20} strokeWidth={1.75} /> },
    { id: 'compare', label: 'Compare', icon: <GitCompareArrows size={20} strokeWidth={1.75} /> },
    { id: 'me', label: 'Me', icon: <User size={20} strokeWidth={1.75} /> },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="ak-bottom-bar fixed bottom-0 left-0 right-0 z-30 flex justify-center px-4 pt-2 pointer-events-none"
    >
      <div className="pointer-events-auto grid w-full max-w-[408px] md:max-w-[560px] grid-cols-5 items-center rounded-[32px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)]/95 p-1.5 shadow-lg backdrop-blur-md">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-[26px] px-1 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[var(--bg-soft)] text-[var(--brand-green)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.icon}
              <span className={`text-[11px] leading-none ${isActive ? 'font-bold' : 'font-medium'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function AkSearchDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = React.useState('');
  const { selectCar } = useAutokiraStore();

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const filtered = ALL_CATALOG_CARS.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.brand.toLowerCase().includes(q) ||
      c.powertrain.toLowerCase().includes(q)
  ).slice(0, 30);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Search cars"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] rounded-[28px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Search cars</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex size-10 items-center justify-center rounded-full bg-[var(--bg-soft)] text-[var(--text-primary)] cursor-pointer"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>

        <div className="relative mb-4">
          <Search
            size={18}
            strokeWidth={1.75}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Proton, Perodua, Honda, EV..."
            className="w-full min-h-[44px] rounded-full border border-[var(--stroke-subtle)] bg-[var(--bg-canvas)] pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-green)]"
          />
        </div>

        <div className="max-h-[55dvh] space-y-2 overflow-y-auto">
          {filtered.map((car) => (
            <button
              key={car.id}
              type="button"
              onClick={() => {
                selectCar(car.id, 'car-detail');
                onClose();
              }}
              className="flex w-full items-center justify-between gap-3 rounded-[18px] border border-[var(--stroke-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-left hover:bg-[var(--bg-soft)] transition-colors cursor-pointer"
            >
              <div>
                <div className="text-sm font-bold text-[var(--text-primary)]">{car.name}</div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {formatRm(car.priceRm)} · {car.powertrain.toUpperCase()}
                </div>
              </div>
              <AkBadge tone="soft">View</AkBadge>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="py-6 text-center text-sm text-[var(--text-secondary)]">
              No matching car found. Try Proton, Perodua, BYD, or Honda.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Asks for the home electricity bill in RM (what people actually know) and stores it as kWh,
 * which the TNB tariff maths needs.
 */
export function AkTnbBillSlider({
  kwh,
  onChangeKwh,
}: {
  kwh: number;
  onChangeKwh: (kwh: number) => void;
}) {
  const billRm = Math.round(calculateTnbBill(kwh).totalAmount / 10) * 10;
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between gap-3 text-xs font-semibold text-[var(--text-secondary)]">
        <span>Your usual TNB bill (before the car)</span>
        <span className="tabular-nums font-bold text-[var(--text-primary)]">{formatRm(billRm)}</span>
      </div>
      <input
        type="range"
        min={50}
        max={600}
        step={10}
        value={Math.min(600, Math.max(50, billRm))}
        aria-label="Usual monthly TNB electricity bill in RM"
        onChange={(e) => onChangeKwh(Math.round(estimateKwhFromTnbBill(Number(e.target.value))))}
        className="ak-slider"
      />
      <p className="text-[11px] leading-4 text-[var(--text-secondary)]">
        Charging adds to your TNB bill. We work out the extra using the TNB tariff tiers.
      </p>
    </div>
  );
}
