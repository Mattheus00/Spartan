import React from 'react';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SpartanTabBar } from '../../src/components/navigation/SpartanTabBar';
import { ScreenBottomInsetContext } from '../../src/components/ui/Screen';
import { useTheme } from '../../src/providers/ThemeProvider';

export default function TabsLayout() {
  const { colors, layout } = useTheme();
  const insets = useSafeAreaInsets();
  const barBottom = Math.max(insets.bottom, 8) + 6;

  return (
    <ScreenBottomInsetContext.Provider
      value={layout.tabBarHeight + barBottom + 12}
    >
      <Tabs
        tabBar={(props) => (
          <SpartanTabBar
            state={props.state}
            descriptors={props.descriptors as never}
            bottom={barBottom}
          />
        )}
        screenOptions={{
          headerShown: false,
          lazy: true,
          sceneStyle: { backgroundColor: colors.background },
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Início' }} />
        <Tabs.Screen name="challenges" options={{ title: 'Desafios' }} />
        <Tabs.Screen name="train" options={{ title: 'Treinar' }} />
        <Tabs.Screen name="ranking" options={{ title: 'Ranking' }} />
        <Tabs.Screen name="profile" options={{ title: 'Perfil' }} />
      </Tabs>
    </ScreenBottomInsetContext.Provider>
  );
}
