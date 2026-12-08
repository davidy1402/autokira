import { useEffect } from 'react';
import { AppScreen, useAutokiraStore } from './stores/autokira.store';
import { AkBottomTabBar } from './components/ak/AkPrimitives';
import { BuyerHomeScreen } from './components/ak/BuyerHomeScreen';
import {
  CarDetailScreen,
  FindCarStep1Screen,
  FindCarStep2Screen,
  YourMatchesScreen,
} from './components/ak/FinderFlowScreens';
import {
  AffordabilityCheckScreen,
  CompareCarsScreen,
  TrueMonthlyCostScreen,
  WhatCanIAffordScreen,
} from './components/ak/CalculatorScreens';
import {
  DealerChecklistScreen,
  MeScreen,
  QuoteCheckScreen,
} from './components/ak/DealerAndMeScreens';
import {
  BudgetFitScreen,
  ShareWithClientScreen,
  YourClientsScreen,
} from './components/ak/SalesModeScreens';
import {
  AssumptionsScreen,
  CarLoanSetupScreen,
  CashOrLoanScreen,
  DrivingHabitsScreen,
  ExportReportScreen,
  FiveYearCostScreen,
  GoDeeperScreen,
  HiddenCostsScreen,
  LoanDetailsScreen,
  SavedScenariosScreen,
  WhatIfScreen,
} from './components/ak/DeepDiveScreens';

const ROUTABLE_SCREENS: readonly AppScreen[] = [
  'home', 'find-step-1', 'find-step-2', 'matches', 'car-detail', 'what-can-i-afford',
  'true-monthly-cost', 'affordability-check', 'compare', 'dealer-checklist', 'quote-check', 'me',
  'clients', 'budget-fit', 'share-client', 'go-deeper', 'car-loan-setup', 'driving-habits',
  'five-year-cost', 'cash-or-loan', 'loan-details', 'what-if', 'hidden-costs', 'assumptions',
  'export-report', 'saved-scenarios',
];

function screenFromHash(hash: string): AppScreen | null {
  const id = hash.replace(/^#\/?/, '');
  return (ROUTABLE_SCREENS as readonly string[]).includes(id) ? (id as AppScreen) : null;
}

/** Mirrors the in-app screen into the URL hash so the browser / Android Back button works. */
function useHashRouting(screen: AppScreen) {
  useEffect(() => {
    const fromUrl = screenFromHash(window.location.hash);
    const start = fromUrl ?? useAutokiraStore.getState().screen;
    useAutokiraStore.setState({ screen: start, history: [] });
    window.history.replaceState({ akScreen: start }, '', `#/${start}`);

    const onPop = () => {
      const target = screenFromHash(window.location.hash) ?? 'home';
      useAutokiraStore.setState((s) => ({ screen: target, history: s.history.slice(0, -1) }));
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (screenFromHash(window.location.hash) !== screen) {
      window.history.pushState({ akScreen: screen }, '', `#/${screen}`);
    }
  }, [screen]);
}

export function App() {
  const { screen, theme } = useAutokiraStore();
  useHashRouting(screen);

  useEffect(() => {
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
      if (metaThemeColor) metaThemeColor.setAttribute('content', '#0b1512');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
      if (metaThemeColor) metaThemeColor.setAttribute('content', '#f4f6f1');
    }
  }, [theme]);

  const renderScreen = () => {
    switch (screen) {
      case 'home':
        return <BuyerHomeScreen />;
      case 'find-step-1':
        return <FindCarStep1Screen />;
      case 'find-step-2':
        return <FindCarStep2Screen />;
      case 'matches':
        return <YourMatchesScreen />;
      case 'car-detail':
        return <CarDetailScreen />;
      case 'what-can-i-afford':
        return <WhatCanIAffordScreen />;
      case 'true-monthly-cost':
        return <TrueMonthlyCostScreen />;
      case 'affordability-check':
        return <AffordabilityCheckScreen />;
      case 'compare':
        return <CompareCarsScreen />;
      case 'dealer-checklist':
        return <DealerChecklistScreen />;
      case 'quote-check':
        return <QuoteCheckScreen />;
      case 'me':
        return <MeScreen />;
      case 'clients':
        return <YourClientsScreen />;
      case 'budget-fit':
        return <BudgetFitScreen />;
      case 'share-client':
        return <ShareWithClientScreen />;
      case 'go-deeper':
        return <GoDeeperScreen />;
      case 'car-loan-setup':
        return <CarLoanSetupScreen />;
      case 'driving-habits':
        return <DrivingHabitsScreen />;
      case 'five-year-cost':
        return <FiveYearCostScreen />;
      case 'cash-or-loan':
        return <CashOrLoanScreen />;
      case 'loan-details':
        return <LoanDetailsScreen />;
      case 'what-if':
        return <WhatIfScreen />;
      case 'hidden-costs':
        return <HiddenCostsScreen />;
      case 'assumptions':
        return <AssumptionsScreen />;
      case 'export-report':
        return <ExportReportScreen />;
      case 'saved-scenarios':
        return <SavedScenariosScreen />;
      default:
        return <BuyerHomeScreen />;
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased">
      <div className="ak-shell">{renderScreen()}</div>
      <AkBottomTabBar />
    </div>
  );
}

export default App;
