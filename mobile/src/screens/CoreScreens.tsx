import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Calculator,
  CarFront,
  Check,
  ChevronRight,
  ClipboardCheck,
  Info,
  Minus,
  Plus,
  SlidersHorizontal,
  GitCompareArrows,
  Moon,
  Search,
  Share2,
  Sun,
  Trash2,
  X,
} from 'lucide-react-native';
import {
  ALL_CATALOG_CARS,
  AUTOKIRA_CARS,
  DEALER_CHECKLIST_SECTIONS,
  findCatalogCar,
} from '../../../src/data/autokiraCatalog';
import {
  calculateFiveYearEconomicCost,
  calculateMaxAffordableCarPrice,
  calculateTrueMonthlyCost,
  evaluateAffordability,
  matchCarsForFinder,
  monthlyKmForDailyDistance,
} from '../../../src/utils/ownershipMath';
import { useMobileOwnershipParams, useMobileStore } from '../store/mobileStore';
import { FUEL_PRICES, formatFuelPriceDate } from '../../../src/data/fuelPrice';
import { AkPalette } from '../theme/tokens';

function formatRm(amount: number): string {
  return `RM ${Math.round(amount).toLocaleString('en-MY')}`;
}

function TopHeader({
  palette,
  kicker,
  showBack,
  onBack,
  onSearch,
}: {
  palette: AkPalette;
  kicker: string;
  showBack?: boolean;
  onBack?: () => void;
  onSearch?: () => void;
}) {
  const { theme, toggleTheme, goBack } = useMobileStore();
  return (
    <View style={styles.topHeader}>
      <View style={styles.rowCenter}>
        {showBack && (
          <Pressable
            onPress={onBack ?? (() => goBack())}
            accessibilityLabel="Go back"
            style={[
              styles.iconCircle,
              { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
            ]}
          >
            <ArrowLeft size={19} color={palette.textPrimary} />
          </Pressable>
        )}
        <Text style={[styles.kicker, { color: palette.brandGreen }]}>{kicker}</Text>
      </View>

      <View style={styles.rowCenter}>
        {onSearch && (
          <Pressable
            onPress={onSearch}
            accessibilityLabel="Search cars"
            style={[
              styles.iconCircle,
              { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
            ]}
          >
            <Search size={18} color={palette.textPrimary} />
          </Pressable>
        )}
        <Pressable
          onPress={toggleTheme}
          accessibilityLabel="Toggle theme"
          style={[
            styles.iconCircle,
            { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
          ]}
        >
          {theme === 'dark' ? (
            <Sun size={18} color={palette.textPrimary} />
          ) : (
            <Moon size={18} color={palette.textPrimary} />
          )}
        </Pressable>
      </View>
    </View>
  );
}

export function SearchCarModal({
  visible,
  palette,
  onClose,
  onSelect,
}: {
  visible: boolean;
  palette: AkPalette;
  onClose: () => void;
  onSelect: (carId: string) => void;
}) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const filtered = ALL_CATALOG_CARS.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.brand.toLowerCase().includes(q) ||
      c.powertrain.toLowerCase().includes(q)
  ).slice(0, 25);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View
          style={[
            styles.modalSheet,
            { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
          ]}
        >
          <View style={styles.spaceBetween}>
            <Text style={[styles.h2, { color: palette.textPrimary }]}>Search cars</Text>
            <Pressable
              onPress={onClose}
              style={[styles.iconCircle, { backgroundColor: palette.bgSoft, borderColor: 'transparent' }]}
            >
              <X size={18} color={palette.textPrimary} />
            </Pressable>
          </View>

          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search Proton, Perodua, BYD, Tesla..."
            placeholderTextColor={palette.textMuted}
            style={[
              styles.searchInput,
              {
                backgroundColor: palette.bgCanvas,
                borderColor: palette.strokeSubtle,
                color: palette.textPrimary,
              },
            ]}
          />

          <ScrollView style={{ maxHeight: 360 }} contentContainerStyle={{ gap: 8 }}>
            {filtered.map((car) => (
              <Pressable
                key={car.id}
                onPress={() => {
                  onSelect(car.id);
                  onClose();
                }}
                style={[
                  styles.listItem,
                  { backgroundColor: palette.bgCanvas, borderColor: palette.strokeSubtle },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>
                    {car.name}
                  </Text>
                  <Text style={[styles.caption, { color: palette.textSecondary }]}>
                    {formatRm(car.priceRm)} · {car.powertrain.toUpperCase()}
                  </Text>
                </View>
                <View style={[styles.pill, { backgroundColor: palette.bgSoft }]}>
                  <Text style={[styles.pillText, { color: palette.brandGreen }]}>View</Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export function HomeScreen({ palette }: { palette: AkPalette }) {
  const { setTab, setSubView, selectCar } = useMobileStore();
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <TopHeader palette={palette} kicker="AUTOKIRA" onSearch={() => setSearchOpen(true)} />

      <View style={styles.section}>
        <Text style={[styles.h1, { color: palette.textPrimary }]}>
          Buy your next car with confidence
        </Text>
        <Text style={[styles.body, { color: palette.textSecondary }]}>
          Pick a car, see the real monthly cost, and know what to ask at the dealership.
        </Text>
      </View>

      <View style={[styles.heroCard, { backgroundColor: palette.bgInverse }]}>
        <View style={[styles.pill, { backgroundColor: palette.bgAccent, alignSelf: 'flex-start' }]}>
          <Text style={[styles.pillText, { color: palette.textOnAccent }]}>NEW CAR FINDER</Text>
        </View>
        <Text style={[styles.h2, { color: palette.textInverse, marginTop: 8 }]}>
          Not sure which car fits you?
        </Text>
        <Text style={[styles.body, { color: 'rgba(255,255,255,0.84)', marginTop: 4 }]}>
          3 quick questions. 3 cars that match your budget.
        </Text>
        <View style={[styles.spaceBetween, { marginTop: 14 }]}>
          <Pressable
            onPress={() => setTab('find', 'find-step-1')}
            style={[styles.ctaLime, { backgroundColor: palette.bgAccent }]}
          >
            <Text style={[styles.ctaLimeText, { color: palette.textOnAccent }]}>Find my car</Text>
            <ArrowRight size={17} color={palette.textOnAccent} />
          </Pressable>
          <CarFront size={46} color={palette.bgAccent} />
        </View>
      </View>

      <Text style={[styles.h2, { color: palette.textPrimary, marginTop: 8 }]}>Your toolkit</Text>
      <View style={styles.grid2}>
        {[
          {
            title: 'What can I afford?',
            subtitle: 'Budget to price',
            icon: <Calculator size={18} color={palette.brandGreen} />,
            onPress: () => setTab('calculate', 'what-can-i-afford'),
          },
          {
            title: 'Dealer checklist',
            subtitle: 'Before you sign',
            icon: <ClipboardCheck size={18} color={palette.brandGreen} />,
            onPress: () => setTab('me', 'dealer-checklist'),
          },
          {
            title: 'Compare cars',
            subtitle: 'Side by side',
            icon: <GitCompareArrows size={18} color={palette.brandGreen} />,
            onPress: () => setTab('compare', 'main'),
          },
          {
            title: 'Saved scenarios',
            subtitle: 'Your garage',
            icon: <Bookmark size={18} color={palette.brandGreen} />,
            onPress: () => setTab('me', 'saved-scenarios'),
          },
        ].map((item) => (
          <Pressable
            key={item.title}
            onPress={item.onPress}
            style={[
              styles.toolCard,
              { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
            ]}
          >
            <View style={[styles.badgeIcon, { backgroundColor: palette.bgSoft }]}>
              {item.icon}
            </View>
            <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>{item.title}</Text>
            <Text style={[styles.caption, { color: palette.textSecondary }]}>{item.subtitle}</Text>
          </Pressable>
        ))}
      </View>

      <SearchCarModal
        visible={searchOpen}
        palette={palette}
        onClose={() => setSearchOpen(false)}
        onSelect={(id) => {
          selectCar(id, 'car-detail', 'find');
          setSubView('car-detail');
        }}
      />
    </ScrollView>
  );
}

export function FindScreen({ palette }: { palette: AkPalette }) {
  const {
    subView,
    setSubView,
    setTab,
    finderBudgetRm,
    setFinderBudgetRm,
    dailyDistance,
    setDailyDistance,
    passengers,
    setPassengers,
    selectedCarId,
    selectCar,
    savedCarIds,
    toggleSaveCar,
    monthlyKm,
    setMonthlyKm,
  } = useMobileStore();
  const params = useMobileOwnershipParams();

  if (subView === 'car-detail') {
    const car = findCatalogCar(selectedCarId);
    const isSaved = savedCarIds.includes(car.id);
    const breakdown = calculateTrueMonthlyCost(car, params);

    return (
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TopHeader
          palette={palette}
          kicker={car.brand.toUpperCase()}
          showBack
        />
        <View style={styles.spaceBetween}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.h1, { color: palette.textPrimary }]}>{car.name}</Text>
            <Text style={[styles.caption, { color: palette.textSecondary }]}>
              Sample price {formatRm(car.priceRm)} on the road
            </Text>
          </View>
          <Pressable
            onPress={() => toggleSaveCar(car.id)}
            style={[
              styles.iconCircle,
              {
                backgroundColor: isSaved ? palette.bgSoft : palette.bgSurface,
                borderColor: isSaved ? palette.brandGreen : palette.strokeSubtle,
              },
            ]}
          >
            <Bookmark
              size={18}
              color={isSaved ? palette.brandGreen : palette.textPrimary}
              fill={isSaved ? palette.brandGreen : 'none'}
            />
          </Pressable>
        </View>

        <View style={[styles.heroCard, { backgroundColor: palette.bgInverse }]}>
          <Text style={[styles.kicker, { color: palette.bgAccent }]}>EST. TRUE MONTHLY COST</Text>
          <Text style={[styles.bigStat, { color: palette.textInverse }]}>
            {formatRm(breakdown.totalMonthlyRm)}
            <Text style={{ fontSize: 14, fontWeight: '500' }}> / month</Text>
          </Text>
          <View style={[styles.rowCenter, { marginTop: 12 }]}>
            <Pressable
              onPress={() => setTab('calculate', 'main')}
              style={[styles.ctaLime, { backgroundColor: palette.bgAccent, flex: 1, justifyContent: 'center' }]}
            >
              <Text style={[styles.ctaLimeText, { color: palette.textOnAccent }]}>
                Cost breakdown
              </Text>
            </Pressable>
          </View>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
          ]}
        >
          <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>In plain words</Text>
          <Text style={[styles.body, { color: palette.textSecondary }]}>
            {car.powertrainSummary} · {car.powertrainDetail}
          </Text>
          <Text style={[styles.body, { color: palette.textSecondary }]}>
            {car.efficiencyDetail} ({formatRm(breakdown.energyRm)}/mo at {monthlyKm} km).
          </Text>
          <Text style={[styles.caption, { color: palette.textMuted }]}>{car.safetyNote}</Text>
        </View>
      </ScrollView>
    );
  }

  if (subView === 'matches') {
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
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TopHeader
          palette={palette}
          kicker="YOUR MATCHES"
          showBack
        />
        <Text style={[styles.h1, { color: palette.textPrimary }]}>{headline}</Text>
        <Text style={[styles.body, { color: palette.textSecondary }]}>
          {fitCount === 0
            ? `These are the closest to your ${formatRm(finderBudgetRm)}/month all-in budget.`
            : `Based on ${formatRm(finderBudgetRm)}/month all-in budget.`}
        </Text>
        {fitCount === 0 && (
          <Pressable
            onPress={() => setTab('find', 'main')}
            accessibilityRole="button"
            style={[styles.primaryBtn, { backgroundColor: palette.bgWarnSoft, flexDirection: 'row', gap: 8 }]}
          >
            <SlidersHorizontal size={16} color={palette.textWarn} />
            <Text style={[styles.primaryBtnText, { color: palette.textWarn }]}>Change my budget</Text>
          </Pressable>
        )}
        {matches.map(({ car, breakdown, withinBudget }) => (
          <View
            key={car.id}
            style={[
              styles.card,
              { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
            ]}
          >
            <View style={styles.spaceBetween}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>{car.name}</Text>
                <Text style={[styles.caption, { color: palette.textSecondary }]}>
                  {formatRm(car.priceRm)}
                </Text>
              </View>
              <View
                style={[
                  styles.pill,
                  { backgroundColor: withinBudget ? palette.bgSoft : palette.bgWarnSoft },
                ]}
              >
                <Text
                  style={[
                    styles.pillText,
                    { color: withinBudget ? palette.brandGreen : palette.textWarn },
                  ]}
                >
                  {withinBudget ? 'Fits budget' : 'Over budget'}
                </Text>
              </View>
            </View>
            <Text style={[styles.h2, { color: palette.brandGreen }]}>
              {formatRm(breakdown.totalMonthlyRm)} / mo
            </Text>
            <Text style={[styles.caption, { color: palette.textSecondary }]}>
              {car.matchSummary}
            </Text>
            <Pressable
              onPress={() => selectCar(car.id, 'car-detail')}
              style={[styles.primaryBtn, { backgroundColor: palette.bgInverse }]}
            >
              <Text style={[styles.primaryBtnText, { color: palette.textInverse }]}>
                View details
              </Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    );
  }

  if (subView === 'find-step-2') {
    return (
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TopHeader
          palette={palette}
          kicker="STEP 2 OF 2"
          showBack
        />
        <Text style={[styles.h1, { color: palette.textPrimary }]}>How will you drive?</Text>
        {(
          [
            { id: 'under_30', title: 'Under 30 km', sub: 'Short city trips' },
            { id: '30_to_60', title: '30 to 60 km', sub: 'Daily commute' },
            { id: 'over_60', title: 'Over 60 km', sub: 'Highway & long trips' },
          ] as const
        ).map((opt) => {
          const active = dailyDistance === opt.id;
          return (
            <Pressable
              key={opt.id}
              onPress={() => setDailyDistance(opt.id)}
              style={[
                styles.listItem,
                {
                  backgroundColor: active ? palette.bgSoft : palette.bgSurface,
                  borderColor: active ? palette.brandGreen : palette.strokeSubtle,
                },
              ]}
            >
              <View>
                <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>{opt.title}</Text>
                <Text style={[styles.caption, { color: palette.textSecondary }]}>{opt.sub}</Text>
              </View>
            </Pressable>
          );
        })}

        <Text style={[styles.kicker, { color: palette.textSecondary, marginTop: 8 }]}>
          WHO RIDES WITH YOU?
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(
            [
              { id: 'solo_couple', label: 'Just me or partner' },
              { id: 'family_kids', label: 'Small family' },
              { id: 'frequent_passengers', label: '5+ passengers' },
            ] as const
          ).map((opt) => {
            const active = passengers === opt.id;
            return (
              <Pressable
                key={opt.id}
                onPress={() => setPassengers(opt.id)}
                style={[
                  styles.chipBtn,
                  {
                    backgroundColor: active ? palette.bgInverse : palette.bgSurface,
                    borderColor: palette.strokeSubtle,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.pillText,
                    { color: active ? palette.textInverse : palette.textPrimary },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={() => {
            // Carry the answer into every later screen so the numbers stay identical.
            setMonthlyKm(monthlyKmForDailyDistance(dailyDistance));
            setSubView('matches');
          }}
          style={[styles.primaryBtn, { backgroundColor: palette.bgInverse, marginTop: 8 }]}
        >
          <Text style={[styles.primaryBtnText, { color: palette.textInverse }]}>
            See my matches
          </Text>
        </Pressable>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <TopHeader palette={palette} kicker="STEP 1 OF 2" />
      <Text style={[styles.h1, { color: palette.textPrimary }]}>
        What monthly payment feels comfortable?
      </Text>
      <View
        style={[
          styles.card,
          { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
        ]}
      >
        <Text style={[styles.kicker, { color: palette.textSecondary }]}>MONTHLY BUDGET</Text>
        <Text style={[styles.bigStat, { color: palette.textPrimary }]}>
          {formatRm(finderBudgetRm)}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {[900, 1200, 1500, 2000, 2500].map((v) => (
            <Pressable
              key={v}
              onPress={() => setFinderBudgetRm(v)}
              style={[
                styles.chipBtn,
                {
                  backgroundColor: finderBudgetRm === v ? palette.bgInverse : palette.bgSoft,
                  borderColor: 'transparent',
                },
              ]}
            >
              <Text
                style={[
                  styles.pillText,
                  { color: finderBudgetRm === v ? palette.textInverse : palette.textPrimary },
                ]}
              >
                {formatRm(v)}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Pressable
        onPress={() => setSubView('find-step-2')}
        style={[styles.primaryBtn, { backgroundColor: palette.bgInverse }]}
      >
        <Text style={[styles.primaryBtnText, { color: palette.textInverse }]}>Continue</Text>
      </Pressable>
    </ScrollView>
  );
}

export function CalculateScreen({ palette }: { palette: AkPalette }) {
  const {
    subView,
    setSubView,
    selectedCarId,
    selectCar,
    downPaymentRm,
    setDownPaymentRm,
    tenureYears,
    setTenureYears,
    flatInterestRatePct,
    setFlatInterestRatePct,
    finderBudgetRm,
    monthlyTakeHomeRm,
    resaleValue5YrRm,
  } = useMobileStore();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [showEirHelp, setShowEirHelp] = useState(false);

  const car = findCatalogCar(selectedCarId);
  const params = useMobileOwnershipParams();
  const breakdown = calculateTrueMonthlyCost(car, params);
  // Same figure as the 5-year cost screen, so the app never shows two "5-year" totals.
  const econ = calculateFiveYearEconomicCost(car, params, resaleValue5YrRm);
  const stepRate = (delta: number) =>
    setFlatInterestRatePct(
      Math.min(8, Math.max(1, Math.round((flatInterestRatePct + delta) * 10) / 10))
    );

  if (subView === 'what-can-i-afford') {
    const { maxCarPriceRm, maxLoanRm } = calculateMaxAffordableCarPrice(
      finderBudgetRm,
      downPaymentRm,
      tenureYears,
      flatInterestRatePct
    );
    return (
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TopHeader
          palette={palette}
          kicker="BUDGET FIRST"
          showBack
        />
        <Text style={[styles.h1, { color: palette.textPrimary }]}>
          How much car can I afford?
        </Text>
        <View style={[styles.heroCard, { backgroundColor: palette.bgInverse }]}>
          <Text style={[styles.kicker, { color: palette.bgAccent }]}>
            YOU CAN LOOK AT CARS UP TO
          </Text>
          <Text style={[styles.bigStat, { color: palette.textInverse }]}>
            {formatRm(maxCarPriceRm)}
          </Text>
          <Text style={[styles.caption, { color: 'rgba(255,255,255,0.82)', marginTop: 6 }]}>
            Loan about {formatRm(maxLoanRm)} plus {formatRm(downPaymentRm)} down payment.
          </Text>
        </View>
      </ScrollView>
    );
  }

  if (subView === 'five-year-cost') {
    return (
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TopHeader
          palette={palette}
          kicker="OWNERSHIP OUTLOOK"
          showBack
        />
        <Text style={[styles.h1, { color: palette.textPrimary }]}>5-year cost</Text>
        <View style={[styles.heroCard, { backgroundColor: palette.bgInverse }]}>
          <Text style={[styles.kicker, { color: palette.bgAccent }]}>ESTIMATED 5-YEAR COST</Text>
          <Text style={[styles.bigStat, { color: palette.textInverse }]}>
            {formatRm(econ.fiveYearCostRm)}
          </Text>
          <Text style={[styles.caption, { color: 'rgba(255,255,255,0.82)', marginTop: 6 }]}>
            Includes value lost when you sell the car after 5 years for about{' '}
            {formatRm(resaleValue5YrRm)}. Spread out, that is about{' '}
            {formatRm(econ.monthlyEquivalentRm)} a month, more than your monthly bills because of
            that resale loss.
          </Text>
        </View>
        <View
          style={[
            styles.card,
            { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
          ]}
        >
          <View style={styles.spaceBetween}>
            <Text style={[styles.body, { color: palette.textSecondary }]}>Value lost on resale</Text>
            <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>
              {formatRm(econ.valueLostOnResaleRm)}
            </Text>
          </View>
          <View style={styles.spaceBetween}>
            <Text style={[styles.body, { color: palette.textSecondary }]}>Loan interest (5 yrs)</Text>
            <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>
              {formatRm(econ.loanInterest5YrRm)}
            </Text>
          </View>
          <View style={styles.spaceBetween}>
            <Text style={[styles.body, { color: palette.textSecondary }]}>Running costs</Text>
            <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>
              {formatRm(econ.runningCosts5YrRm)}
            </Text>
          </View>
        </View>
      </ScrollView>
    );
  }

  if (subView === 'affordability-check') {
    const check = evaluateAffordability(breakdown.totalMonthlyRm, monthlyTakeHomeRm);
    return (
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TopHeader
          palette={palette}
          kicker="BUDGET CHECK"
          showBack
        />
        <Text style={[styles.h1, { color: palette.textPrimary }]}>Can I afford it?</Text>
        <View
          style={[
            styles.card,
            { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
          ]}
        >
          <Text style={[styles.bigStat, { color: palette.textPrimary }]}>{check.ratioPct}%</Text>
          <Text style={[styles.body, { color: palette.textSecondary }]}>
            {check.statusLabel} · {formatRm(breakdown.totalMonthlyRm)} of{' '}
            {formatRm(monthlyTakeHomeRm)}
          </Text>
          <Text style={[styles.caption, { color: palette.brandGreen }]}>
            You keep {formatRm(check.keepEachMonthRm)} each month
          </Text>
        </View>
      </ScrollView>
    );
  }

  const handleShare = async () => {
    await Share.share({
      message: `AutoKira Estimate — ${car.name}\nTrue monthly cost: ${formatRm(
        breakdown.totalMonthlyRm
      )}\n5-year cost to own (incl. resale loss): ${formatRm(econ.fiveYearCostRm)}`,
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <TopHeader palette={palette} kicker="CALCULATE" />
      <Text style={[styles.h1, { color: palette.textPrimary }]}>Your true monthly cost</Text>

      <Pressable
        onPress={() => setPickerOpen(true)}
        style={[
          styles.listItem,
          { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
        ]}
      >
        <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>{car.name}</Text>
        <Text style={[styles.caption, { color: palette.brandGreen }]}>Change</Text>
      </Pressable>

      <View style={[styles.heroCard, { backgroundColor: palette.bgInverse }]}>
        <View style={styles.spaceBetween}>
          <Text style={[styles.kicker, { color: palette.bgAccent }]}>PER MONTH</Text>
          <Pressable
            onPress={() => setShowEirHelp((v) => !v)}
            accessibilityRole="button"
            accessibilityState={{ expanded: showEirHelp }}
            hitSlop={8}
            style={styles.eirChip}
          >
            <Text style={[styles.caption, { color: 'rgba(255,255,255,0.9)' }]}>
              Real interest {breakdown.effectiveInterestRatePct}% a year
            </Text>
            <Info size={13} color="rgba(255,255,255,0.9)" />
          </Pressable>
        </View>
        <Text style={[styles.bigStat, { color: palette.textInverse }]}>
          {formatRm(breakdown.totalMonthlyRm)}
        </Text>
        {showEirHelp && (
          <Text style={[styles.caption, styles.eirHelp, { color: 'rgba(255,255,255,0.9)' }]}>
            The bank quotes {flatInterestRatePct}% flat, but that charges interest on the full loan
            every year. The real yearly rate (EIR) is about {breakdown.effectiveInterestRatePct}%.
            Compare EIR between banks.
          </Text>
        )}
        <Pressable
          onPress={() => setSubView('five-year-cost')}
          accessibilityRole="button"
          style={[styles.spaceBetween, { marginTop: 8, minHeight: 44 }]}
        >
          <Text style={[styles.body, { color: 'rgba(255,255,255,0.85)', flex: 1 }]}>
            About {formatRm(econ.fiveYearCostRm)} to own it for 5 years, incl. value lost when you
            sell
          </Text>
          <ChevronRight size={16} color="rgba(255,255,255,0.85)" />
        </Pressable>
      </View>

      <View
        style={[
          styles.card,
          styles.spaceBetween,
          { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text style={[styles.body, { color: palette.textSecondary }]}>Bank flat rate</Text>
          <Text style={[styles.caption, { color: palette.textSecondary }]}>
            Ask your bank for this number
          </Text>
        </View>
        <Pressable
          onPress={() => stepRate(-0.1)}
          accessibilityLabel="Lower flat rate"
          style={[styles.stepBtn, { backgroundColor: palette.bgSoft }]}
        >
          <Minus size={16} color={palette.textPrimary} />
        </Pressable>
        <Text style={[styles.cardTitle, { color: palette.textPrimary, width: 52, textAlign: 'center' }]}>
          {flatInterestRatePct.toFixed(1)}%
        </Text>
        <Pressable
          onPress={() => stepRate(0.1)}
          accessibilityLabel="Raise flat rate"
          style={[styles.stepBtn, { backgroundColor: palette.bgSoft }]}
        >
          <Plus size={16} color={palette.textPrimary} />
        </Pressable>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
        ]}
      >
        {[
          { label: 'Financing', val: breakdown.financingRm },
          {
            label:
              car.powertrain === 'ev'
                ? 'Home TNB charging'
                : `Fuel at RM ${params.petrolPricePerLitre.toFixed(2)}/L`,
            val: breakdown.energyRm,
          },
          { label: 'Insurance and road tax', val: breakdown.insuranceAndTaxRm },
          { label: 'Service and upkeep', val: breakdown.serviceAndUpkeepRm },
        ].map((r) => (
          <View key={r.label} style={styles.spaceBetween}>
            <Text style={[styles.body, { color: palette.textSecondary }]}>{r.label}</Text>
            <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>
              {formatRm(r.val)}
            </Text>
          </View>
        ))}
      </View>

      <Text style={[styles.caption, { color: palette.textSecondary }]}>
        {car.powertrain !== 'ev'
          ? `Fuel: BUDI95 RON95 price from ${FUEL_PRICES.source}, updated ${formatFuelPriceDate()}. `
          : ''}
        Car price is a sample. Not included: parking, tolls and depreciation.
      </Text>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[5, 7, 9].map((yr) => (
          <Pressable
            key={yr}
            onPress={() => setTenureYears(yr)}
            style={[
              styles.chipBtn,
              {
                flex: 1,
                alignItems: 'center',
                backgroundColor: tenureYears === yr ? palette.bgInverse : palette.bgSurface,
                borderColor: palette.strokeSubtle,
              },
            ]}
          >
            <Text
              style={[
                styles.pillText,
                { color: tenureYears === yr ? palette.textInverse : palette.textPrimary },
              ]}
            >
              {yr} years
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Pressable
          onPress={() => setSubView('five-year-cost')}
          style={[
            styles.chipBtn,
            { flex: 1, alignItems: 'center', backgroundColor: palette.bgSoft, borderColor: 'transparent' },
          ]}
        >
          <Text style={[styles.pillText, { color: palette.brandGreen }]}>5-year cost</Text>
        </Pressable>
        <Pressable
          onPress={() => setSubView('affordability-check')}
          style={[
            styles.chipBtn,
            { flex: 1, alignItems: 'center', backgroundColor: palette.bgSoft, borderColor: 'transparent' },
          ]}
        >
          <Text style={[styles.pillText, { color: palette.brandGreen }]}>Affordability</Text>
        </Pressable>
        <Pressable
          onPress={handleShare}
          style={[
            styles.chipBtn,
            { alignItems: 'center', backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
          ]}
        >
          <Share2 size={16} color={palette.textPrimary} />
        </Pressable>
      </View>

      <View style={[styles.rowCenter, { gap: 8 }]}>
        <Pressable
          onPress={() => setDownPaymentRm(Math.max(0, downPaymentRm - 2000))}
          style={[styles.chipBtn, { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle }]}
        >
          <Text style={[styles.pillText, { color: palette.textPrimary }]}>- RM 2k deposit</Text>
        </Pressable>
        <Pressable
          onPress={() => setDownPaymentRm(downPaymentRm + 2000)}
          style={[styles.chipBtn, { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle }]}
        >
          <Text style={[styles.pillText, { color: palette.textPrimary }]}>+ RM 2k deposit</Text>
        </Pressable>
      </View>

      <SearchCarModal
        visible={pickerOpen}
        palette={palette}
        onClose={() => setPickerOpen(false)}
        onSelect={(id) => selectCar(id)}
      />
    </ScrollView>
  );
}

export function CompareScreen({ palette }: { palette: AkPalette }) {
  const { compareCarAId, compareCarBId } =
    useMobileStore();
  const carA = findCatalogCar(compareCarAId);
  const carB = findCatalogCar(compareCarBId);
  const params = useMobileOwnershipParams();
  const costA = calculateTrueMonthlyCost(carA, params);
  const costB = calculateTrueMonthlyCost(carB, params);
  const diff = Math.abs(costA.totalMonthlyRm - costB.totalMonthlyRm);
  const winner = costA.totalMonthlyRm <= costB.totalMonthlyRm ? carA : carB;

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <TopHeader palette={palette} kicker="COMPARE" />
      <Text style={[styles.h1, { color: palette.textPrimary }]}>Compare cars</Text>

      <View style={[styles.heroCard, { backgroundColor: palette.bgInverse }]}>
        <Text style={[styles.kicker, { color: palette.bgAccent }]}>
          {winner.shortName.toUpperCase()} COSTS LESS BY
        </Text>
        <Text style={[styles.bigStat, { color: palette.textInverse }]}>{formatRm(diff)} / mo</Text>
        <Text style={[styles.caption, { color: 'rgba(255,255,255,0.82)', marginTop: 4 }]}>
          About {formatRm(diff * 60)} over 5 years.
        </Text>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
        ]}
      >
        <View style={styles.spaceBetween}>
          <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>Breakdown</Text>
          <Text style={[styles.caption, { color: palette.textSecondary }]}>
            {carA.shortName} vs {carB.shortName}
          </Text>
        </View>
        {[
          { label: 'Monthly total', a: costA.totalMonthlyRm, b: costB.totalMonthlyRm },
          { label: 'Financing', a: costA.financingRm, b: costB.financingRm },
          { label: 'Energy', a: costA.energyRm, b: costB.energyRm },
          { label: 'Insurance & tax', a: costA.insuranceAndTaxRm, b: costB.insuranceAndTaxRm },
          { label: 'Service', a: costA.serviceAndUpkeepRm, b: costB.serviceAndUpkeepRm },
        ].map((r) => (
          <View key={r.label} style={styles.spaceBetween}>
            <Text style={[styles.body, { color: palette.textSecondary }]}>{r.label}</Text>
            <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>
              {formatRm(r.a)} · {formatRm(r.b)}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

export function MeScreen({ palette }: { palette: AkPalette }) {
  const {
    subView,
    setSubView,
    profileName,
    setProfileName,
    checkedIds,
    toggleChecklistItem,
    savedScenarios,
    deleteScenario,
    resetSampleScenarios,
    selectCar,
  } = useMobileStore();
  const [editingScenarios, setEditingScenarios] = useState(false);

  if (subView === 'dealer-checklist') {
    return (
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TopHeader
          palette={palette}
          kicker="BEFORE YOU SIGN"
          showBack
        />
        <Text style={[styles.h1, { color: palette.textPrimary }]}>Dealer checklist</Text>
        {DEALER_CHECKLIST_SECTIONS.map((sec) => (
          <View key={sec.id} style={{ gap: 8 }}>
            <Text style={[styles.kicker, { color: palette.textSecondary }]}>{sec.title}</Text>
            {sec.items.map((item) => {
              const done = checkedIds.includes(item.id);
              return (
                <Pressable
                  key={item.id}
                  onPress={() => toggleChecklistItem(item.id)}
                  style={[
                    styles.listItem,
                    { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
                  ]}
                >
                  <View
                    style={[
                      styles.checkBox,
                      {
                        borderColor: done ? palette.brandGreen : palette.strokeSubtle,
                        backgroundColor: done ? palette.brandGreen : 'transparent',
                      },
                    ]}
                  >
                    {done && <Check size={13} color="#ffffff" />}
                  </View>
                  <Text
                    style={[
                      styles.body,
                      {
                        flex: 1,
                        color: done ? palette.textMuted : palette.textPrimary,
                        textDecorationLine: done ? 'line-through' : 'none',
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </ScrollView>
    );
  }

  if (subView === 'saved-scenarios') {
    return (
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TopHeader
          palette={palette}
          kicker="YOUR GARAGE"
          showBack
        />
        <View style={styles.spaceBetween}>
          <Text style={[styles.h1, { color: palette.textPrimary }]}>Saved scenarios</Text>
          {savedScenarios.length > 0 && (
            <Pressable
              onPress={() => setEditingScenarios((v) => !v)}
              style={[
                styles.chipBtn,
                { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
              ]}
            >
              <Text style={[styles.pillText, { color: palette.textPrimary }]}>
                {editingScenarios ? 'Done' : 'Edit'}
              </Text>
            </Pressable>
          )}
        </View>

        {savedScenarios.length === 0 ? (
          <View
            style={[
              styles.card,
              {
                backgroundColor: palette.bgSurface,
                borderColor: palette.strokeSubtle,
                alignItems: 'center',
              },
            ]}
          >
            <Text style={[styles.h2, { color: palette.textPrimary }]}>No car estimates yet</Text>
            <Pressable
              onPress={resetSampleScenarios}
              style={[styles.primaryBtn, { backgroundColor: palette.bgInverse, paddingHorizontal: 20 }]}
            >
              <Text style={[styles.primaryBtnText, { color: palette.textInverse }]}>
                Restore samples
              </Text>
            </Pressable>
          </View>
        ) : (
          savedScenarios.map((scen) => (
            <Pressable
              key={scen.id}
              onPress={() => selectCar(scen.carId, 'main', 'calculate')}
              style={[
                styles.card,
                { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
              ]}
            >
              <View style={styles.spaceBetween}>
                <View style={[styles.pill, { backgroundColor: palette.bgSoft }]}>
                  <Text style={[styles.pillText, { color: palette.brandGreen }]}>{scen.label}</Text>
                </View>
                {editingScenarios && (
                  <Pressable onPress={() => deleteScenario(scen.id)}>
                    <Trash2 size={16} color={palette.textDanger} />
                  </Pressable>
                )}
              </View>
              <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>{scen.title}</Text>
              <Text style={[styles.caption, { color: palette.textSecondary }]}>
                {formatRm(scen.monthlyCostRm)} / mo ·{' '}
                {scen.fiveYearCostRm === null
                  ? 'Not calculated yet'
                  : `${formatRm(scen.fiveYearCostRm)} (5y)`}
              </Text>
            </Pressable>
          ))
        )}
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <TopHeader palette={palette} kicker="YOUR SPACE" />
      <Text style={[styles.h1, { color: palette.textPrimary }]}>Me</Text>

      <View
        style={[
          styles.card,
          { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
        ]}
      >
        <Text style={[styles.kicker, { color: palette.textSecondary }]}>DRIVER NAME</Text>
        <TextInput
          value={profileName}
          onChangeText={setProfileName}
          style={[
            styles.searchInput,
            {
              backgroundColor: palette.bgCanvas,
              borderColor: palette.strokeSubtle,
              color: palette.textPrimary,
            },
          ]}
        />
      </View>

      <Pressable
        onPress={() => setSubView('saved-scenarios')}
        style={[
          styles.listItem,
          { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
        ]}
      >
        <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>Saved scenarios</Text>
        <Text style={[styles.caption, { color: palette.brandGreen }]}>
          {savedScenarios.length} saved
        </Text>
      </Pressable>

      <Pressable
        onPress={() => setSubView('dealer-checklist')}
        style={[
          styles.listItem,
          { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
        ]}
      >
        <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>Dealer checklist</Text>
        <Text style={[styles.caption, { color: palette.brandGreen }]}>
          {checkedIds.length} done
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 112,
    gap: 14,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  spaceBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  section: { gap: 6 },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  h1: {
    fontSize: 27,
    fontWeight: '800',
    lineHeight: 33,
  },
  h2: {
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 26,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500',
  },
  bigStat: {
    fontSize: 34,
    fontWeight: '800',
    marginTop: 4,
  },
  heroCard: {
    borderRadius: 26,
    padding: 20,
  },
  card: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  grid2: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  toolCard: {
    width: '48.3%',
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  badgeIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  ctaLime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  ctaLimeText: {
    fontSize: 15,
    fontWeight: '700',
  },
  primaryBtn: {
    borderRadius: 999,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  chipBtn: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 14,
    minHeight: 44,
    justifyContent: 'center',
  },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eirChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  eirHelp: {
    marginTop: 8,
    lineHeight: 18,
    borderRadius: 14,
    padding: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 10,
  },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  searchInput: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    fontWeight: '600',
  },
});
