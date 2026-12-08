import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  AUTOKIRA_CARS,
  findCatalogCar,
} from '../../../src/data/autokiraCatalog';
import {
  DailyDistanceOption,
  DEFAULT_OWNERSHIP_PARAMS,
  OwnershipParams,
  PassengerOption,
} from '../../../src/utils/ownershipMath';

export type MobileTab = 'home' | 'find' | 'calculate' | 'compare' | 'me';
export type MobileSubView =
  | 'main'
  | 'find-step-1'
  | 'find-step-2'
  | 'matches'
  | 'car-detail'
  | 'what-can-i-afford'
  | 'affordability-check'
  | 'five-year-cost'
  | 'dealer-checklist'
  | 'saved-scenarios';

export interface MobileScenario {
  id: string;
  label: string;
  carId: string;
  title: string;
  subtitle: string;
  monthlyCostRm: number;
  fiveYearCostRm: number | null;
}

const DEFAULT_SCENARIOS: MobileScenario[] = [
  {
    id: 'scen-a',
    label: 'SCENARIO A',
    carId: 'city-sedan-15',
    title: 'City Sedan 1.5',
    subtitle: 'Base case, 9 year loan',
    monthlyCostRm: 1148,
    fiveYearCostRm: 80720,
  },
  {
    id: 'scen-b',
    label: 'SCENARIO B',
    carId: 'city-sedan-15',
    title: 'City Sedan 1.5, lower resale',
    subtitle: 'What-if: resale RM 38,000',
    monthlyCostRm: 1148,
    fiveYearCostRm: 88720,
  },
  {
    id: 'scen-c',
    label: 'SCENARIO C',
    carId: 'urban-hatch-12',
    title: 'Urban Hatch 1.2',
    subtitle: 'Cheapest to own',
    monthlyCostRm: 1010,
    fiveYearCostRm: null,
  },
];

interface MobileState {
  tab: MobileTab;
  subView: MobileSubView;
  /** Where the user came from, so Back (on screen or Android hardware) returns there. */
  navHistory: Array<{ tab: MobileTab; subView: MobileSubView }>;
  theme: 'light' | 'dark';
  profileName: string;

  finderBudgetRm: number;
  dailyDistance: DailyDistanceOption;
  passengers: PassengerOption;

  selectedCarId: string;
  compareCarAId: string;
  compareCarBId: string;
  savedCarIds: string[];

  downPaymentRm: number;
  tenureYears: number;
  flatInterestRatePct: number;
  monthlyTakeHomeRm: number;
  monthlyKm: number;
  homeBaselineKwh: number;
  resaleValue5YrRm: number;

  checkedIds: string[];
  savedScenarios: MobileScenario[];

  setTab: (tab: MobileTab, subView?: MobileSubView) => void;
  setSubView: (subView: MobileSubView) => void;
  /** Returns false when there is nothing to go back to (lets Android close the app). */
  goBack: () => boolean;
  setFlatInterestRatePct: (v: number) => void;
  toggleTheme: () => void;
  setProfileName: (name: string) => void;
  setFinderBudgetRm: (v: number) => void;
  setDailyDistance: (d: DailyDistanceOption) => void;
  setPassengers: (p: PassengerOption) => void;
  selectCar: (id: string, subView?: MobileSubView, tab?: MobileTab) => void;
  toggleSaveCar: (id: string) => void;
  setCompareCarA: (id: string) => void;
  setCompareCarB: (id: string) => void;
  setDownPaymentRm: (v: number) => void;
  setTenureYears: (v: number) => void;
  setMonthlyTakeHomeRm: (v: number) => void;
  setMonthlyKm: (v: number) => void;
  setHomeBaselineKwh: (v: number) => void;
  toggleChecklistItem: (id: string) => void;
  deleteScenario: (id: string) => void;
  resetSampleScenarios: () => void;
}

export const useMobileStore = create<MobileState>()(
  persist(
    (set, get) => ({
      tab: 'home',
      subView: 'main',
      navHistory: [],
      theme: 'light',
      profileName: 'David Yong',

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
      homeBaselineKwh: DEFAULT_OWNERSHIP_PARAMS.homeBaselineKwh,
      resaleValue5YrRm: 46000,

      checkedIds: ['chk-otr', 'chk-highway', 'chk-addons'],
      savedScenarios: DEFAULT_SCENARIOS,

      setTab: (tab, subView = 'main') =>
        set((s) =>
          // Jumping from a tool card into another tab keeps a way back; a tab bar tap starts fresh.
          subView === 'main'
            ? { tab, subView, navHistory: [] }
            : { tab, subView, navHistory: [...s.navHistory.slice(-12), { tab: s.tab, subView: s.subView }] }
        ),
      setSubView: (subView) =>
        set((s) =>
          s.subView === subView
            ? s
            : {
                subView,
                navHistory: [...s.navHistory.slice(-12), { tab: s.tab, subView: s.subView }],
              }
        ),
      goBack: () => {
        const { navHistory, subView } = get();
        if (navHistory.length > 0) {
          const prev = navHistory[navHistory.length - 1];
          set({ tab: prev.tab, subView: prev.subView, navHistory: navHistory.slice(0, -1) });
          return true;
        }
        if (subView !== 'main') {
          set({ subView: 'main' });
          return true;
        }
        return false;
      },
      setFlatInterestRatePct: (flatInterestRatePct) => set({ flatInterestRatePct }),
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      setProfileName: (profileName) => set({ profileName }),
      setFinderBudgetRm: (finderBudgetRm) => set({ finderBudgetRm }),
      setDailyDistance: (dailyDistance) => set({ dailyDistance }),
      setPassengers: (passengers) => set({ passengers }),
      selectCar: (id, subView, tab) => {
        const car = findCatalogCar(id);
        set((s) => {
          const moving = (subView && subView !== s.subView) || (tab && tab !== s.tab);
          return {
            selectedCarId: id,
            resaleValue5YrRm: Math.round(car.priceRm * 0.5),
            subView: subView ?? s.subView,
            tab: tab ?? s.tab,
            navHistory: moving
              ? [...s.navHistory.slice(-12), { tab: s.tab, subView: s.subView }]
              : s.navHistory,
          };
        });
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
      setMonthlyTakeHomeRm: (monthlyTakeHomeRm) => set({ monthlyTakeHomeRm }),
      setMonthlyKm: (monthlyKm) => set({ monthlyKm }),
      setHomeBaselineKwh: (homeBaselineKwh) => set({ homeBaselineKwh }),
      toggleChecklistItem: (id) =>
        set((s) => ({
          checkedIds: s.checkedIds.includes(id)
            ? s.checkedIds.filter((x) => x !== id)
            : [...s.checkedIds, id],
        })),
      deleteScenario: (id) =>
        set((s) => ({
          savedScenarios: s.savedScenarios.filter((sc) => sc.id !== id),
        })),
      resetSampleScenarios: () => set({ savedScenarios: DEFAULT_SCENARIOS }),
    }),
    {
      name: 'autokira-mobile-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        theme: s.theme,
        profileName: s.profileName,
        finderBudgetRm: s.finderBudgetRm,
        dailyDistance: s.dailyDistance,
        passengers: s.passengers,
        selectedCarId: s.selectedCarId,
        compareCarAId: s.compareCarAId,
        compareCarBId: s.compareCarBId,
        savedCarIds: s.savedCarIds,
        downPaymentRm: s.downPaymentRm,
        tenureYears: s.tenureYears,
        flatInterestRatePct: s.flatInterestRatePct,
        resaleValue5YrRm: s.resaleValue5YrRm,
        monthlyTakeHomeRm: s.monthlyTakeHomeRm,
        monthlyKm: s.monthlyKm,
        homeBaselineKwh: s.homeBaselineKwh,
        checkedIds: s.checkedIds,
        savedScenarios: s.savedScenarios,
      }),
    }
  )
);

/** Single source of truth for ownership inputs, so every mobile screen shows the same numbers. */
export function useMobileOwnershipParams(): OwnershipParams {
  const downPaymentRm = useMobileStore((s) => s.downPaymentRm);
  const tenureYears = useMobileStore((s) => s.tenureYears);
  const flatInterestRatePct = useMobileStore((s) => s.flatInterestRatePct);
  const monthlyKm = useMobileStore((s) => s.monthlyKm);
  const homeBaselineKwh = useMobileStore((s) => s.homeBaselineKwh);
  return {
    ...DEFAULT_OWNERSHIP_PARAMS,
    downPaymentRm,
    tenureYears,
    flatInterestRatePct,
    monthlyKm,
    homeBaselineKwh,
  };
}
