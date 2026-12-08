import { useState } from 'react';
import {
  ArrowRight,
  Calculator,
  CarFront,
  ClipboardCheck,
  FileText,
  GitCompareArrows,
  Search,
} from 'lucide-react';
import { useAutokiraStore } from '../../stores/autokira.store';
import { AkBadge, AkSearchDialog, AkTopBar } from './AkPrimitives';

export function BuyerHomeScreen() {
  const { navigate } = useAutokiraStore();
  const [searchOpen, setSearchOpen] = useState(false);

  const toolkitItems = [
    {
      title: 'What can I afford?',
      subtitle: 'Budget to price',
      icon: <Calculator size={18} strokeWidth={1.75} />,
      onClick: () => navigate('what-can-i-afford'),
    },
    {
      title: 'Check a quote',
      subtitle: 'Spot extra fees',
      icon: <FileText size={18} strokeWidth={1.75} />,
      onClick: () => navigate('quote-check'),
    },
    {
      title: 'Dealer checklist',
      subtitle: 'Before you sign',
      icon: <ClipboardCheck size={18} strokeWidth={1.75} />,
      onClick: () => navigate('dealer-checklist'),
    },
    {
      title: 'Compare cars',
      subtitle: 'Side by side',
      icon: <GitCompareArrows size={18} strokeWidth={1.75} />,
      onClick: () => navigate('compare'),
    },
  ];

  return (
    <div className="space-y-4">
      <AkTopBar
        kicker="AUTOKIRA"
        rightSlot={
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search cars"
            className="inline-flex size-10 items-center justify-center rounded-full bg-[var(--bg-surface)] border border-[var(--stroke-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-soft)] transition-colors cursor-pointer"
          >
            <Search size={18} strokeWidth={1.75} />
          </button>
        }
      />

      <main className="space-y-4 px-5">
        <div className="space-y-2">
          <h1 className="text-[28px] font-extrabold leading-[34px] tracking-[-0.02em] text-[var(--text-primary)]">
            Buy your next car with confidence
          </h1>
          <p className="text-sm font-medium leading-5 text-[var(--text-secondary)]">
            Pick a car, see the real monthly cost, and know what to ask at the dealership.
          </p>
        </div>

        <section
          aria-label="Car Finder"
          className="relative overflow-hidden rounded-[28px] bg-[var(--bg-inverse)] p-5 text-[var(--text-inverse)]"
        >
          <div className="relative z-10 flex flex-col items-start gap-2.5 max-w-[230px] md:max-w-[420px]">
            <AkBadge tone="accent">NEW CAR FINDER</AkBadge>
            <h2 className="text-xl font-bold leading-[26px]">
              Not sure which car fits you?
            </h2>
            <p className="text-sm font-medium leading-5 text-white/85">
              3 quick questions. 3 cars that match your budget.
            </p>
            <button
              type="button"
              onClick={() => navigate('find-step-1')}
              className="mt-1 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--bg-accent)] px-4 py-2.5 text-[15px] font-semibold text-[var(--text-on-accent)] hover:brightness-95 transition cursor-pointer"
            >
              <span>Find my car</span>
              <ArrowRight size={18} strokeWidth={2} />
            </button>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 bottom-3 md:right-8 md:bottom-1/2 md:translate-y-1/2 md:size-40 flex size-28 items-center justify-center rounded-full bg-white/10 text-[var(--bg-accent)]"
          >
            <CarFront size={58} strokeWidth={1.5} />
          </div>
        </section>

        <section aria-label="Your toolkit" className="space-y-3 pt-1">
          <h2 className="text-xl font-bold leading-[26px] text-[var(--text-primary)]">
            Your toolkit
          </h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {toolkitItems.map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={item.onClick}
                className="flex flex-col items-start gap-2.5 rounded-[20px] border border-[var(--stroke-subtle)] bg-[var(--bg-surface)] p-4 text-left hover:border-[var(--brand-green)] transition-colors cursor-pointer"
              >
                <div className="flex size-9 items-center justify-center rounded-full bg-[var(--bg-soft)] text-[var(--brand-green)]">
                  {item.icon}
                </div>
                <div className="space-y-0.5">
                  <div className="text-[15px] font-semibold leading-5 text-[var(--text-primary)]">
                    {item.title}
                  </div>
                  <div className="text-xs font-medium text-[var(--text-secondary)]">
                    {item.subtitle}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>

      <AkSearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
