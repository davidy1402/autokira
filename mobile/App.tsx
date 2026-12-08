import { StatusBar } from 'expo-status-bar';
import {
  Calculator,
  Compass,
  GitCompareArrows,
  Home,
  User,
} from 'lucide-react-native';
import { useEffect } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  CalculateScreen,
  CompareScreen,
  FindScreen,
  HomeScreen,
  MeScreen,
} from './src/screens/CoreScreens';
import { MobileTab, useMobileStore } from './src/store/mobileStore';
import { DARK_PALETTE, LIGHT_PALETTE } from './src/theme/tokens';

function AppShell() {
  const { tab, setTab, theme } = useMobileStore();
  const palette = theme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;

  // Android hardware Back steps back through screens; only exits the app from a tab root.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () =>
      useMobileStore.getState().goBack()
    );
    return () => sub.remove();
  }, []);

  const tabs: { id: MobileTab; label: string; icon: (c: string) => React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: (c) => <Home size={20} color={c} /> },
    { id: 'find', label: 'Find', icon: (c) => <Compass size={20} color={c} /> },
    { id: 'calculate', label: 'Calculate', icon: (c) => <Calculator size={20} color={c} /> },
    { id: 'compare', label: 'Compare', icon: (c) => <GitCompareArrows size={20} color={c} /> },
    { id: 'me', label: 'Me', icon: (c) => <User size={20} color={c} /> },
  ];

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: palette.bgCanvas }]} edges={['top', 'bottom']}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />

      {/* Tablets: keep a readable column instead of stretching cards edge to edge. */}
      <View style={styles.content}>
        {tab === 'home' && <HomeScreen palette={palette} />}
        {tab === 'find' && <FindScreen palette={palette} />}
        {tab === 'calculate' && <CalculateScreen palette={palette} />}
        {tab === 'compare' && <CompareScreen palette={palette} />}
        {tab === 'me' && <MeScreen palette={palette} />}
      </View>

      <View style={styles.tabBarWrap} pointerEvents="box-none">
        <View
          style={[
            styles.tabBar,
            { backgroundColor: palette.bgSurface, borderColor: palette.strokeSubtle },
          ]}
        >
          {tabs.map((t) => {
            const active = tab === t.id;
            const color = active ? palette.brandGreen : palette.textSecondary;
            return (
              <Pressable
                key={t.id}
                onPress={() => setTab(t.id, 'main')}
                style={[
                  styles.tabItem,
                  { backgroundColor: active ? palette.bgSoft : 'transparent' },
                ]}
              >
                {t.icon(color)}
                <Text style={[styles.tabLabel, { color, fontWeight: active ? '700' : '500' }]}>
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppShell />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flex: 1, width: '100%', maxWidth: 760, alignSelf: 'center' },
  tabBarWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 14,
    alignItems: 'center',
  },
  tabBar: {
    width: '100%',
    maxWidth: 560,
    flexDirection: 'row',
    borderRadius: 30,
    borderWidth: 1,
    padding: 5,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  tabItem: {
    flex: 1,
    minHeight: 50,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabLabel: {
    fontSize: 11,
  },
});
