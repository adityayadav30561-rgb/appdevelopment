import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, usePathname } from 'expo-router';
import { useGame } from '@/store/game';
import { medalById } from '@/data/content';
import { C, shadow } from '@/theme';
import { haptic } from '@/lib/haptics';
import { Sheet } from './Sheet';
import { Button, T, Tap } from './ui';
import { Medal } from './Medal';
import { Icon } from './Icon';

/** App-wide moments: a lost streak on opening the app, and a medal toast when one is won. */
export function GlobalOverlays() {
  const enlisted = useGame((s) => s.enlisted);
  const streakLost = useGame((s) => s.streakLost);
  const shields = useGame((s) => s.streak.shields);
  const newMedals = useGame((s) => s.newMedals);
  const keep = useGame((s) => s.keepStreakWithShield);
  const accept = useGame((s) => s.acceptStreakLoss);
  const check = useGame((s) => s.checkStreak);
  const shift = useGame((s) => s.shiftMedal);
  const path = usePathname();
  const inDuel = path.startsWith('/duel/match');

  useEffect(() => {
    if (enlisted) check();
  }, [enlisted, check]);

  return (
    <>
      <Sheet open={!!streakLost && !inDuel} dismissable={false}>
        <View style={{ alignItems: 'center', gap: 8, paddingTop: 4 }}>
          <View style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: C.redSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="flame" size={40} color={C.faint} />
          </View>
          <T v="h2" style={{ marginTop: 6 }}>Streak broken</T>
          <T v="body" style={{ textAlign: 'center' }}>
            You missed a day and your {streakLost}-day streak went cold.{shields > 0 ? ' A streak shield can save it.' : ' Start a new one today.'}
          </T>
        </View>
        <View style={{ gap: 10, marginTop: 20 }}>
          {shields > 0 && <Button label={`Use streak shield (${shields} left)`} kind="brass" icon="shield" onPress={() => { haptic.success(); keep(); }} />}
          <Button label="Start again" kind="ghost" onPress={accept} />
        </View>
      </Sheet>
      {newMedals[0] && !inDuel && <MedalToast key={newMedals[0]} id={newMedals[0]} onDone={shift} delay={path.startsWith('/duel/result') ? 2600 : 0} />}
    </>
  );
}

function MedalToast({ id, onDone, delay }: { id: string; onDone: () => void; delay: number }) {
  const insets = useSafeAreaInsets();
  const v = useRef(new Animated.Value(0)).current;
  const def = medalById(id);
  useEffect(() => {
    const t = setTimeout(haptic.success, delay);
    Animated.sequence([
      Animated.delay(delay),
      Animated.spring(v, { toValue: 1, useNativeDriver: Platform.OS !== 'web', bounciness: 10 }),
      Animated.delay(3200),
      Animated.timing(v, { toValue: 0, duration: 260, easing: Easing.in(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }),
    ]).start(onDone);
    return () => clearTimeout(t);
  }, [v, onDone, delay]);
  return (
    <Animated.View style={{ position: 'absolute', top: insets.top + 8, left: 14, right: 14, opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-120, 0] }) }] }}>
      <Tap onPress={() => router.push('/medals')} style={[{ backgroundColor: C.oliveDeep, borderRadius: 20, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: 'rgba(224,184,78,0.4)' }, shadow(3)]}>
        <Medal def={def} size={36} />
        <View style={{ flex: 1 }}>
          <T v="label" style={{ color: C.brassBright }}>Medal awarded</T>
          <T v="h3" style={{ color: C.white }}>{def.name}</T>
          <T v="small" style={{ color: 'rgba(255,255,255,0.7)' }}>{def.how}</T>
        </View>
      </Tap>
    </Animated.View>
  );
}
