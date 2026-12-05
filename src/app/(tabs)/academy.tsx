import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { C, F, R, shadow } from '@/theme';
import { COURSES, inr } from '@/data/content';
import { useGame } from '@/store/game';
import { Chip, Rise, Screen, Section, T, Tap } from '@/components/ui';
import { CourseRow, Topo } from '@/components/game';

const FILTERS = [['all', 'All'], ['free', 'Free'], ['paid', 'Premium'], ['mine', 'My courses']] as const;
type Filter = (typeof FILTERS)[number][0];

export default function Academy() {
  const [f, setF] = useState<Filter>('all');
  const owned = useGame((s) => s.owned);
  const done = useGame((s) => s.done);
  const featured = COURSES.find((c) => c.featured)!;
  const list = COURSES.filter((c) =>
    f === 'all' ? true : f === 'free' ? c.price === 0 : f === 'paid' ? c.price > 0 : owned.includes(c.id) || c.lessons.some((l) => done.includes(l.id)),
  );

  return (
    <Screen title="Academy" kicker="Free and premium courses">
      <View style={{ flexDirection: 'row', marginHorizontal: 20, marginTop: 8, padding: 4, borderRadius: 14, backgroundColor: C.surfaceAlt }}>
        {FILTERS.map(([id, label]) => (
          <Tap key={id} onPress={() => setF(id)} style={{ flex: 1, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: f === id ? C.surface : 'transparent', ...(f === id ? shadow(1) : {}) }}>
            <Text style={{ fontFamily: F.body, fontSize: 13, fontWeight: '700', color: f === id ? C.ink : C.muted }}>{label}</Text>
          </Tap>
        ))}
      </View>

      {f !== 'free' && f !== 'mine' && (
        <Rise style={{ paddingHorizontal: 20, marginTop: 16 }}>
          <Tap onPress={() => router.push(`/course/${featured.id}`)} scale={0.98} style={[{ borderRadius: R.xl, overflow: 'hidden' }, shadow(2)]}>
            <LinearGradient colors={featured.cover} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 18, minHeight: 190, justifyContent: 'space-between' }}>
              <Topo color={featured.ink} opacity={0.12} />
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <Chip label="Featured" bg={C.brassBright} color={C.oliveNight} icon="star" />
                <Chip label="2× XP on drills" bg="rgba(255,255,255,0.12)" color={C.white} />
              </View>
              <View>
                <T v="label" style={{ color: featured.ink }}>{featured.exam}</T>
                <Text style={{ fontFamily: F.display, fontSize: 36, lineHeight: 38, color: C.white, textTransform: 'uppercase', marginTop: 2 }}>{featured.title}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
                  <Text style={{ fontFamily: F.display, fontSize: 24, color: featured.ink }}>{owned.includes(featured.id) ? 'Owned' : inr(featured.price)}</Text>
                  {!owned.includes(featured.id) && featured.mrp && <Text style={{ fontFamily: F.body, fontSize: 14, color: 'rgba(255,255,255,0.5)', textDecorationLine: 'line-through' }}>{inr(featured.mrp)}</Text>}
                  <Text style={{ fontFamily: F.body, fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>· first lesson free</Text>
                </View>
              </View>
            </LinearGradient>
          </Tap>
        </Rise>
      )}

      <Section title={f === 'free' ? 'Free to start' : f === 'paid' ? 'Premium tracks' : f === 'mine' ? 'In progress' : 'All courses'} action={`${list.length} courses`}>
        {list.map((c) => <CourseRow key={c.id} c={c} />)}
        {list.length === 0 && <T v="body" style={{ paddingHorizontal: 20 }}>Start any course and it will show up here.</T>}
      </Section>
    </Screen>
  );
}
