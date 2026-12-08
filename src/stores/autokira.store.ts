import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  DailyDistanceOption,
  DEFAULT_OWNERSHIP_PARAMS,
  OwnershipParams,
  PassengerOption,
} from '../utils/ownershipMath';
import {
  AUTOKIRA_CARS,
  DEFAULT_QUOTE_ITEMS,
  DEFAULT_SALES_CLIENTS,
  findCatalogCar,
  QuoteLineItem,
  SalesClient,
} from '../data/autokiraCatalog';
import { FuelSubsidy, ron95PriceFor } from '../data/fuelPrice';

export type AppScreen =
  | 'home'
  | 'find-step-1'
  | 'find-step-2'
  | 'matches'
  | 'car-detail'
  | 'what-can-i-afford'
  | 'true-monthly-cost'
  | 'affordability-check'
  | 'compare'
  | 'dealer-checklist'
  | 'quote-check'
  | 'me'
  | 'clients'
  | 'budget-fit'
  | 'share-client'
  | 'go-deeper'
  | 'car-loan-setup'
  | 'driving-habits'
  | 'five-year-cost'
  | 'cash-or-loan'
  | 'loan-details'
  | 'what-if'
  | 'hidden-costs'
  | 'assumptions'
  | 'export-report'
  | 'saved-scenarios';

export type BottomTab = 'home' | 'find' | 'calculate' | 'compare' | 'me';

export interface SavedScenario {
  id: string;
  label: string;
  carId: string;
  title: string;
  subtitle: string;
  monthlyCostRm: number;
  fiveYearCostRm: number | null;
  resaleValueRm: number;
  targetScreen: 'true-monthly-cost' | 'what-if' | 'car-detail';
}

export const DEFAULT_SCENARIOS: SavedScenario[] = [
  {
    id: 'scen-a',
    label: 'SCENARIO A',
    carId: 'city-sedan-15',
    title: 'City Sedan 1.5',
    subtitle: 'Base case, 9 year loan',
    monthlyCostRm: 1148,
    fiveYearCostRm: 80720,
    resaleValueRm: 46000,
    targetScreen: 'true-monthly-cost',
  },
  {
    id: 'scen-b',
    label: 'SCENARIO B',
    carId: 'city-sedan-15',
    title: 'City Sedan 1.5, lower resale',
    subtitle: 'What-if: resale RM 38,000',
    monthlyCostRm: 1148,
    fiveYearCostRm: 88720,
    resaleValueRm: 38000,
    targetScreen: 'what-if',
  },
  {
    id: 'scen-c',
    label: 'SCENARIO C',
    carId: 'urban-hatch-12',
    title: 'Urban Hatch 1.2',
    subtitle: 'Cheapest to own',
    monthlyCostRm: 1010,
    fiveYearCostRm: null,
    resaleValueRm: 30000,
    targetScreen: 'car-detail',
  },
];

interface AutokiraState {
  screen: AppScreen;
  history: AppScreen[];
  mode: 'buyer' | 'sales';
  theme: 'light' | 'dark';
  profileName: string;
  profileRole: string;

  // Finder state
  finderBudgetRm: number;
  dailyDistance: DailyDistanceOption;
  passengers: PassengerOption;

  // Selected & Saved cars
  selectedCarId: string;
  compareCarAId: string;
  compareCarBId: string;
  savedCarIds: string[];

  // Calculator inputs
  downPaymentRm: number;
  tenureYears: number;
  flatInterestRatePct: number;
  monthlyTakeHomeRm: number;
  monthlyKm: number;
  /** Only used when fuelSubsidy is 'custom'. */
  petrolPricePerLitre: number;
  fuelSubsidy: FuelSubsidy;
  homeBaselineKwh: number;
  resaleValue5YrRm: number;
  loanMethod: 'reducing' | 'flat';

  // Hidden costs
  parkingRm: number;
  tollsRm: number;
  tyreSavingsRm: number;

  // Tools & Scenarios
  checkedIds: string[];
  quoteItems: QuoteLineItem[];
  clients: SalesClient[];
  activeClientId: string;
  savedScenarios: SavedScenario[];

  // Navigation
  navigate: (screen: AppScreen) => void;
  goBack: () => void;
  switchTab: (tab: BottomTab) => void;
  setMode: (mode: 'buyer' | 'sales') => void;
  toggleTheme: () => void;
  setProfileName: (name: string) => void;

  // Actions
  setFinderBudgetRm: (v: number) => void;
  setDailyDistance: (d: DailyDistanceOption) => void;
  setPassengers: (p: PassengerOption) => void;
  selectCar: (id: string, nextScreen?: AppScreen) => void;
  toggleSaveCar: (id: string) => void;
  setCompareCarA: (id: string) => void;
  setCompareCarB: (id: string) => void;
  setDownPaymentRm: (v: number) => void;
  setTenureYears: (v: number) => void;
  setFlatInterestRatePct: (v: number) => void;
  setMonthlyTakeHomeRm: (v: number) => void;
  setMonthlyKm: (v: number) => void;
  setPetrolPricePerLitre: (v: number) => void;
  setFuelSubsidy: (v: FuelSubsidy) => void;
  setHomeBaselineKwh: (v: number) => void;
  setResaleValue5YrRm: (v: number) => void;
  setLoanMethod: (m: 'reducing' | 'flat') => void;
  setHiddenCost: (field: 'parkingRm' | 'tollsRm' | 'tyreSavingsRm', v: number) => void;
  toggleChecklistItem: (id: string) => void;
  updateQuoteAmount: (id: string, amountRm: number) => void;
  selectClient: (clientId: string, nextScreen?: AppScreen) => void;
  addClient: (name: string, monthlyBudgetRm: number, carId: string, note?: string) => void;
  saveWhatIfScenario: (monthlyCostRm: number, fiveYearCostRm: number) => void;
  openScenario: (scenario: SavedScenario) => void;
  renameScenario: (id: string, title: string) => void;
  deleteScenario: (id: string) => void;
  resetSampleScenarios: () => void;
}

const getInitialTheme = (): 'light' | 'dark' => {
  try {
    return localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
};

export const useAutokiraStore = create<AutokiraState>()(
  persist(
    (set, get) => ({
      screen: 'home',
      history: [],
      mode: 'buyer',
      theme: getInitialTheme(),
      profileName: 'Aiman Hakim',
      profileRole: 'First-time car buyer',

      finderBudgetRm: 1200,
      dailyDistance: '30_to_60',
      passengers: 'solo_couple',

      selectedCarId: AUTOKIRA_CARS[0].id,
      compareCarAId: AUTOKIRA_CARS[0].id,
      compareCarBId: AUTOKIRA_CARS[2].id,
      savedCarIds: ['city-sedan-15', 'urban-hatch-12'],

      downPaymentRm: DEFAULT_OWNERSHIP_PARAMS.downPaymentRm,
      tenureYears: DEFAULT_OWNERSHIP_PARAMS.tenureYears,
      flatInterestRatePct: DEFAULT_OWNERSHIP_PARAMS.flatInterestRatePct,
      monthlyTakeHomeRm: 5000,
      monthlyKm: DEFAULT_OWNERSHIP_PARAMS.monthlyKm,
      petrolPricePerLitre: DEFAULT_OWNERSHIP_PARAMS.petrolPricePerLitre,
      fuelSubsidy: 'budi95',
      homeBaselineKwh: DEFAULT_OWNERSHIP_PARAMS.homeBaselineKwh,
      resaleValue5YrRm: 46000,
      loanMethod: 'reducing',

      parkingRm: 120,
      tollsRm: 80,
      tyreSavingsRm: 50,

      checkedIds: ['chk-otr', 'chk-highway', 'chk-addons'],
      quoteItems: DEFAULT_QUOTE_ITEMS,
      clients: DEFAULT_SALES_CLIENTS,
      activeClientId: DEFAULT_SALES_CLIENTS[0].id,
      savedScenarios: DEFAULT_SCENARIOS,

      navigate: (next) => {
        const current = get().screen;
        if (current === next) return;
        set((s) => ({ screen: next, history: [...s.history.slice(-12), current] }));
        if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' });
      },

      goBack: () => {
        const hist = get().history;
        if (hist.length === 0) {
          set({ screen: 'home' });
          return;
        }
        const prev = hist[hist.length - 1];
        set({ screen: prev, history: hist.slice(0, -1) });
        if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' });
      },

      switchTab: (tab) => {
        const { mode } = get();
        let target: AppScreen = 'home';
        if (tab === 'home') target = mode === 'sales' ? 'clients' : 'home';
        if (tab === 'find') target = 'find-step-1';
        if (tab === 'calculate') target = 'true-monthly-cost';
        if (tab === 'compare') target = 'compare';
        if (tab === 'me') target = 'me';
        set({ screen: target, history: [] });
        if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' });
      },

      setMode: (mode) => {
        set((s) => {
          let nextScreen = s.screen;
          if (mode === 'sales' && (s.screen === 'home' || s.screen === 'me')) {
            nextScreen = 'clients';
          } else if (
            mode === 'buyer' &&
            (s.screen === 'clients' || s.screen === 'budget-fit' || s.screen === 'share-client')
          ) {
            nextScreen = 'home';
          }
          return { mode, screen: nextScreen };
        });
      },

      toggleTheme: () => {
        const next = get().theme === 'dark' ? 'light' : 'dark';
        try {
          localStorage.setItem('theme', next);
        } catch {}
        set({ theme: next });
      },

      setProfileName: (profileName) => set({ profileName }),
      setFinderBudgetRm: (finderBudgetRm) => set({ finderBudgetRm }),
      setDailyDistance: (dailyDistance) => set({ dailyDistance }),
      setPassengers: (passengers) => set({ passengers }),

      selectCar: (id, nextScreen) => {
        const car = findCatalogCar(id);
        set((s) => ({
          selectedCarId: id,
          resaleValue5YrRm: Math.round(car.priceRm * 0.5),
          screen: nextScreen ?? s.screen,
          history: nextScreen ? [...s.history.slice(-12), s.screen] : s.history,
        }));
        if (nextScreen && typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'instant' });
        }
      },

      toggleSaveCar: (id) =>
        set((s) => ({
          savedCarIds: s.savedCarIds.includes(id)
            ? s.savedCarIds.filter((x) => x !== id)
            : [...s.savedCarIds, id],
        })),

      setCompareCarA: (compareCarAId) => set({ compareCarAId }),
      setCompareCarB: (compareCarBId) => set({ compareCarBId }),
      setDownPaymentRm: (downPaymentRm) => set({ downPaymentRm }),
      setTenureYears: (tenureYears) => set({ tenureYears }),
      setFlatInterestRatePct: (flatInterestRatePct) => set({ flatInterestRatePct }),
      setMonthlyTakeHomeRm: (monthlyTakeHomeRm) => set({ monthlyTakeHomeRm }),
      setMonthlyKm: (monthlyKm) => set({ monthlyKm }),
      setPetrolPricePerLitre: (petrolPricePerLitre) =>
        set({ petrolPricePerLitre, fuelSubsidy: 'custom' }),
      setFuelSubsidy: (fuelSubsidy) => set({ fuelSubsidy }),
      setHomeBaselineKwh: (homeBaselineKwh) => set({ homeBaselineKwh }),
      setResaleValue5YrRm: (resaleValue5YrRm) => set({ resaleValue5YrRm }),
      setLoanMethod: (loanMethod) => set({ loanMethod }),
      setHiddenCost: (field, v) => set({ [field]: v }),

      toggleChecklistItem: (id) =>
        set((s) => ({
          checkedIds: s.checkedIds.includes(id)
            ? s.checkedIds.filter((x) => x !== id)
            : [...s.checkedIds, id],
        })),

      updateQuoteAmount: (id, amountRm) =>
        set((s) => ({
          quoteItems: s.quoteItems.map((q) => (q.id === id ? { ...q, amountRm } : q)),
        })),

      selectClient: (activeClientId, nextScreen) => {
        const client = get().clients.find((c) => c.id === activeClientId);
        set((s) => ({
          activeClientId,
          selectedCarId: client?.carIds[0] ?? s.selectedCarId,
          screen: nextScreen ?? s.screen,
          history: nextScreen ? [...s.history.slice(-12), s.screen] : s.history,
        }));
      },

      addClient: (name, monthlyBudgetRm, carId, note = 'New enquiry.') => {
        const trimmed = name.trim();
        if (!trimmed) return;
        const parts = trimmed.split(/\s+/);
        const initials = (parts[0]?.[0] ?? 'C') + (parts[1]?.[0] ?? '');
        const newClient: SalesClient = {
          id: `client-${Date.now()}`,
          initials: initials.toUpperCase(),
          name: trimmed,
          carIds: [carId],
          monthlyBudgetRm,
          note: note.trim() || 'New enquiry.',
        };
        set((s) => ({
          clients: [newClient, ...s.clients],
          activeClientId: newClient.id,
        }));
      },

      saveWhatIfScenario: (monthlyCostRm, fiveYearCostRm) => {
        const { selectedCarId, resaleValue5YrRm, savedScenarios } = get();
        const car = findCatalogCar(selectedCarId);
        const updated: SavedScenario = {
          id: 'scen-b',
          label: 'SCENARIO B',
          carId: car.id,
          title: `${car.shortName}, custom resale`,
          subtitle: `What-if: resale RM ${resaleValue5YrRm.toLocaleString('en-MY')}`,
          monthlyCostRm,
          fiveYearCostRm,
          resaleValueRm: resaleValue5YrRm,
          targetScreen: 'what-if',
        };
        const nextList = savedScenarios.some((s) => s.id === 'scen-b')
          ? savedScenarios.map((s) => (s.id === 'scen-b' ? updated : s))
          : [...savedScenarios, updated];
        set({ savedScenarios: nextList });
        get().navigate('saved-scenarios');
      },

      openScenario: (scenario) => {
        set({
          selectedCarId: scenario.carId,
          resaleValue5YrRm: scenario.resaleValueRm,
        });
        get().navigate(scenario.targetScreen);
      },

      renameScenario: (id, title) =>
        set((s) => ({
          savedScenarios: s.savedScenarios.map((sc) =>
            sc.id === id ? { ...sc, title: title.trim() || sc.title } : sc
          ),
        })),

      deleteScenario: (id) =>
        set((s) => ({
          savedScenarios: s.savedScenarios.filter((sc) => sc.id !== id),
        })),

      resetSampleScenarios: () => set({ savedScenarios: DEFAULT_SCENARIOS }),
    }),
    {
      name: 'autokira-store-v1',
      partialize: (state) => ({
        mode: state.mode,
        theme: state.theme,
        profileName: state.profileName,
        finderBudgetRm: state.finderBudgetRm,
        dailyDistance: state.dailyDistance,
        passengers: state.passengers,
        selectedCarId: state.selectedCarId,
        compareCarAId: state.compareCarAId,
        compareCarBId: state.compareCarBId,
        savedCarIds: state.savedCarIds,
        downPaymentRm: state.downPaymentRm,
        tenureYears: state.tenureYears,
        flatInterestRatePct: state.flatInterestRatePct,
        monthlyTakeHomeRm: state.monthlyTakeHomeRm,
        monthlyKm: state.monthlyKm,
        petrolPricePerLitre: state.petrolPricePerLitre,
        fuelSubsidy: state.fuelSubsidy,
        homeBaselineKwh: state.homeBaselineKwh,
        resaleValue5YrRm: state.resaleValue5YrRm,
        loanMethod: state.loanMethod,
        parkingRm: state.parkingRm,
        tollsRm: state.tollsRm,
        tyreSavingsRm: state.tyreSavingsRm,
        checkedIds: state.checkedIds,
        quoteItems: state.quoteItems,
        clients: state.clients,
        activeClientId: state.activeClientId,
        savedScenarios: state.savedScenarios,
      }),
    }
  )
);

/**
 * Single source of truth for the buyer's ownership inputs.
 * Every buyer screen must read params from here so the same car always shows the same numbers.
 */
export function useOwnershipParams(): OwnershipParams {
  const downPaymentRm = useAutokiraStore((s) => s.downPaymentRm);
  const tenureYears = useAutokiraStore((s) => s.tenureYears);
  const flatInterestRatePct = useAutokiraStore((s) => s.flatInterestRatePct);
  const monthlyKm = useAutokiraStore((s) => s.monthlyKm);
  const customPetrolPrice = useAutokiraStore((s) => s.petrolPricePerLitre);
  const fuelSubsidy = useAutokiraStore((s) => s.fuelSubsidy);
  // Live weekly price unless the buyer typed their own.
  const petrolPricePerLitre =
    fuelSubsidy === 'custom' ? customPetrolPrice : ron95PriceFor(fuelSubsidy);
  const homeBaselineKwh = useAutokiraStore((s) => s.homeBaselineKwh);
  return {
    ...DEFAULT_OWNERSHIP_PARAMS,
    downPaymentRm,
    tenureYears,
    flatInterestRatePct,
    monthlyKm,
    petrolPricePerLitre,
    homeBaselineKwh,
  };
}
