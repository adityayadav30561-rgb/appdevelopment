import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { C, F, R, shadow } from '@/theme';
import { dayKey, useGame } from '@/store/game';
import { Icon } from '@/components/Icon';
import { Button, Card, Screen, T } from '@/components/ui';

const localTime = (k: string) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d).getTime();
};

export default function Streak() {
  const s = useGame((x) => x.streak);
  const liveToday = s.last === dayKey();
  // The last seven days, oldest first, lit where the streak covers them.
  const days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000);
    const key = dayKey(d);
    const lastIdx = s.last ? Math.round((localTime(s.last) - localTime(dayKey())) / 86400000) : -99;
    const offset = i - 6; // 0 = today
    const lit = s.count > 0 && offset <= lastIdx && offset > lastIdx - s.count;
    return { label: d.toLocaleDateString('en-IN', { weekday: 'narrow' }), lit, today: key === dayKey() };
  });

  return (
    <Screen title="Streak" kicker="Show up every day" back>
      <View style={[{ marginHorizontal: 20, marginTop: 8, borderRadius: R.xl, overflow: 'hidden' }, shadow(2)]}>
        <LinearGradient colors={liveToday ? ['#F59E3B', '#C2410C'] : ['#8B8F80', '#5E6355']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 22, alignItems: 'center' }}>
          <Icon name="flame" size={64} color={C.white} />
          <Text style={{ fontFamily: F.display, fontSize: 72, lineHeight: 76, color: C.white }}>{s.count}</Text>
          <Text style={{ fontFamily: F.display, fontSize: 20, color: 'rgba(255,255,255,0.9)', textTransform: 'uppercase' }}>day streak</Text>
          <Text style={{ fontFamily: F.body, fontSize: 14, color: 'rgba(255,255,255,0.85)', marginTop: 6, textAlign: 'center' }}>
            {liveToday ? 'Done for today. Come back tomorrow to keep it burning.' : 'Win a duel, finish a drill or a lesson today to keep it alive.'}
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 18 }}>
            {days.map((d, i) => (
              <View key={i} style={{ alignItems: 'center', gap: 4 }}>
                <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: d.lit ? C.white : 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center', borderWidth: d.today ? 2 : 0, borderColor: C.white }}>
                  {d.lit && <Icon name="flame" size={18} color={liveToday ? '#E0761F' : C.muted} />}
                </View>
                <Text style={{ fontFamily: F.body, fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.85)' }}>{d.label}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>
      </View>

      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginTop: 12 }}>
        <Card style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ fontFamily: F.display, fontSize: 28, color: C.ink }}>{s.best}</Text>
          <T v="label">Best streak</T>
        </Card>
        <Card style={{ flex: 1, alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon name="shield" size={22} color={C.navy} />
            <Text style={{ fontFamily: F.display, fontSize: 28, color: C.ink }}>{s.shields}</Text>
          </View>
          <T v="label">Streak shields</T>
        </Card>
      </View>

      <Card style={{ marginHorizontal: 20, marginTop: 12, gap: 8 }}>
        <T v="h3">How streaks work</T>
        <T v="body">Any XP you earn in a day counts: a duel, a drill or a lesson. Miss a day and the streak breaks, unless you spend a streak shield. Head Constables get a fresh shield every week.</T>
        <T v="body">7 days earns the Iron Will medal. 30 days earns Unbroken.</T>
      </Card>

      {!liveToday && (
        <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
          <Button label="Keep it alive: quick duel" kind="danger" icon="duel" onPress={() => router.push({ pathname: '/duel/matchmaking', params: { mode: 'quick' } })} />
        </View>
      )}
    </Screen>
  );
}
