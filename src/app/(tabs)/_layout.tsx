import React from 'react';
import { Platform, Text, View } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from '@/components/Icon';
import { Tap } from '@/components/ui';
import { TourTarget } from '@/components/Tour';
import { C, F, shadow } from '@/theme';

const TABS: { name: string; label: string; icon: IconName }[] = [
  { name: 'index', label: 'Base', icon: 'base' },
  { name: 'academy', label: 'Academy', icon: 'academy' },
  { name: 'duel', label: 'Duel', icon: 'duel' },
  { name: 'ranks', label: 'Ranks', icon: 'ranks' },
  { name: 'profile', label: 'Service', icon: 'profile' },
];

function TabBar({ state, navigation }: { state: { index: number; routes: { name: string; key: string }[] }; navigation: any }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        {
          position: 'absolute', left: 0, right: 0, bottom: 0,
          paddingBottom: Math.max(insets.bottom, 10), paddingTop: 8,
          backgroundColor: 'rgba(255,255,255,0.94)', borderTopWidth: 1, borderTopColor: C.line,
          flexDirection: 'row', alignItems: 'flex-end',
        },
        Platform.OS === 'web' ? ({ backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)' } as object) : null,
      ]}
    >
      {state.routes.map((route, i) => {
        const t = TABS.find((x) => x.name === route.name);
        if (!t) return null;
        const on = state.index === i;
        const go = () => {
          const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!on && !e.defaultPrevented) navigation.navigate(route.name);
        };
        if (t.name === 'duel') {
          return (
            <View key={route.key} style={{ flex: 1, alignItems: 'center' }}>
              <TourTarget id="tab-duel">
              <Tap onPress={go} haptics="press" scale={0.92}
                style={[{ width: 62, height: 62, marginTop: -26, borderRadius: 31, backgroundColor: C.brassBright, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: C.surface }, shadow(2)]}>
                <Icon name="duel" size={28} color={C.oliveNight} strokeWidth={2.4} />
              </Tap>
              </TourTarget>
              <Text onPress={go} style={{ fontFamily: F.display, fontSize: 12, letterSpacing: 0.6, marginTop: 2, color: on ? C.olive : C.muted, textTransform: 'uppercase' }}>Duel</Text>
            </View>
          );
        }
        return (
          <TourTarget key={route.key} id={`tab-${t.name}`} style={{ flex: 1 }}>
          <Tap onPress={go} style={{ alignItems: 'center', gap: 3, paddingVertical: 2 }} scale={0.9}>
            <View style={{ paddingHorizontal: 14, paddingVertical: 3, borderRadius: 14, backgroundColor: on ? C.oliveSoft : 'transparent' }}>
              <Icon name={t.icon} size={23} color={on ? C.olive : C.muted} strokeWidth={on ? 2.3 : 1.9} />
            </View>
            <Text style={{ fontFamily: F.display, fontSize: 12, letterSpacing: 0.6, color: on ? C.olive : C.muted, textTransform: 'uppercase' }}>{t.label}</Text>
          </Tap>
          </TourTarget>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, animation: 'shift', sceneStyle: { backgroundColor: C.bg } }} tabBar={(p: any) => <TabBar {...p} />}>
      {TABS.map((t) => (
        <Tabs.Screen key={t.name} name={t.name} />
      ))}
    </Tabs>
  );
}
