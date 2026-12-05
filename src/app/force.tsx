import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { C, F, R, shadow } from '@/theme';
import { FORCES } from '@/data/forces';
import { rankForXp } from '@/data/ranks';
import { useGame } from '@/store/game';
import { haptic } from '@/lib/haptics';
import { Insignia } from '@/components/Insignia';
import { Icon } from '@/components/Icon';
import { Screen, T, Tap } from '@/components/ui';

/** Change the force whose title the user's insignia carries. */
export default function ForcePicker() {
  const force = useGame((s) => s.force);
  const setForce = useGame((s) => s.setForce);
  const rank = useGame((s) => rankForXp(s.xp));
  return (
    <Screen title="Your force" kicker="Shoulder title" back>
      <T v="body" style={{ marginHorizontal: 20, marginBottom: 12 }}>Your insignia carries the title of the force you want to join. The CAPF AC exam is common to all five.</T>
      <View style={{ marginHorizontal: 20, gap: 10 }}>
        {FORCES.map((f) => {
          const on = f.id === force;
          return (
            <Tap key={f.id} onPress={() => { haptic.success(); setForce(f.id); router.back(); }} scale={0.98}
              style={[{ backgroundColor: C.surface, borderRadius: R.lg, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 2, borderColor: on ? C.brass : 'transparent' }, shadow(1)]}>
              <Insignia rank={rank.id} size={34} force={f.id} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.display, fontSize: 22, color: C.ink }}>{f.abbr}</Text>
                <T v="title" style={{ fontSize: 14 }}>{f.name}</T>
                <T v="small" style={{ fontSize: 12 }}>{f.role}</T>
              </View>
              {on && <Icon name="check" size={22} color={C.brass} strokeWidth={2.6} />}
            </Tap>
          );
        })}
      </View>
    </Screen>
  );
}
