import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { C, F, R, shadow } from '@/theme';
import { courseById, inr } from '@/data/content';
import { useGame, XP } from '@/store/game';
import { Icon, IconName } from '@/components/Icon';
import { Avatar, Button, Chip, Progress, T, Tap } from '@/components/ui';
import { Topo } from '@/components/game';

const KIND: Record<string, { icon: IconName; label: string }> = {
  video: { icon: 'video', label: 'Video lesson' },
  drill: { icon: 'drill', label: '10-question drill' },
  mock: { icon: 'mock', label: 'Timed mock test' },
};

export default function CourseDetail() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = courseById(id ?? '');
  const owned = useGame((s) => (c ? s.owned.includes(c.id) : false));
  const done = useGame((s) => s.done);
  if (!c) return null;
  const unlocked = owned || c.price === 0;
  const count = c.lessons.filter((l) => done.includes(l.id)).length;
  const nextLesson = c.lessons.find((l) => !done.includes(l.id)) ?? c.lessons[0];

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style={c.price ? 'light' : 'dark'} />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 120 }} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={c.cover} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingTop: insets.top + 6, paddingHorizontal: 20, paddingBottom: 26 }}>
          <Topo color={c.ink} opacity={0.14} />
          <Tap onPress={() => router.back()} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.18)', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="back" size={22} color={C.white} strokeWidth={2.4} />
          </Tap>
          <T v="label" style={{ color: c.ink, marginTop: 18 }}>{c.exam}</T>
          <Text style={{ fontFamily: F.display, fontSize: 40, lineHeight: 41, color: c.price ? C.white : C.ink, textTransform: 'uppercase', marginTop: 4 }}>{c.title}</Text>
          <Text style={{ fontFamily: F.body, fontSize: 15, lineHeight: 21, color: c.price ? 'rgba(255,255,255,0.8)' : C.inkSoft, marginTop: 8 }}>{c.blurb}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 }}>
            <Avatar name={c.instructor.replace(/^(Maj\.|Insp\.|Dr\.)\s*(\(Retd\.\))?\s*/, '')} size={34} bg={C.oliveDeep} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.body, fontSize: 14, fontWeight: '700', color: c.price ? C.white : C.ink }}>{c.instructor}</Text>
              <Text style={{ fontFamily: F.body, fontSize: 12, color: c.price ? 'rgba(255,255,255,0.7)' : C.muted }}>★ {c.rating} · {c.learners.toLocaleString('en-IN')} learners · {c.lessons.length} lessons</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={{ marginHorizontal: 20, marginTop: -14, backgroundColor: C.surface, borderRadius: R.lg, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, ...shadow(2) }}>
          <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: C.brassSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="medal" size={22} color={C.brass} />
          </View>
          <View style={{ flex: 1 }}>
            <T v="label" style={{ color: C.brass }}>Finish the course</T>
            <T v="title" style={{ fontSize: 14 }}>Scholar medal and +{XP.course} XP</T>
          </View>
          {unlocked && <Text style={{ fontFamily: F.display, fontSize: 18, color: C.olive }}>{count}/{c.lessons.length}</Text>}
        </View>
        {unlocked && count > 0 && <Progress pct={count / c.lessons.length} color={C.olive} style={{ marginHorizontal: 20, marginTop: 12 }} />}

        <View style={{ marginHorizontal: 20, marginTop: 18, backgroundColor: C.surface, borderRadius: R.lg, overflow: 'hidden', ...shadow(1) }}>
          {c.lessons.map((l, i) => {
            const open = unlocked || l.preview;
            const isDone = done.includes(l.id);
            return (
              <Tap key={l.id} onPress={() => (open ? router.push({ pathname: '/lesson/[id]', params: { id: l.id, course: c.id } }) : router.push(`/checkout/${c.id}`))} scale={0.99}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}>
                <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: isDone ? C.green : open ? C.oliveSoft : C.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={isDone ? 'check' : open ? KIND[l.kind].icon : 'lock'} size={18} color={isDone ? C.white : open ? C.olive : C.faint} strokeWidth={2.2} />
                </View>
                <View style={{ flex: 1 }}>
                  <T v="title" style={{ fontSize: 15, color: open ? C.ink : C.muted }}>{String(i + 1).padStart(2, '0')} · {l.title}</T>
                  <T v="small" style={{ fontSize: 12 }}>{KIND[l.kind].label} · {l.mins} min</T>
                </View>
                {l.preview && !unlocked ? <Chip label="Free preview" bg={C.greenSoft} color={C.green} /> : <Icon name="chevron" size={18} color={C.faint} />}
              </Tap>
            );
          })}
        </View>
      </ScrollView>

      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.line, paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 12, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        {unlocked ? (
          <Button label={count ? 'Continue' : 'Start course'} icon="play" style={{ flex: 1 }} onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: nextLesson.id, course: c.id } })} />
        ) : (
          <>
            <View>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                <Text style={{ fontFamily: F.display, fontSize: 28, color: C.ink }}>{inr(c.price)}</Text>
                {c.mrp && <Text style={{ fontFamily: F.body, fontSize: 13, color: C.faint, textDecorationLine: 'line-through' }}>{inr(c.mrp)}</Text>}
              </View>
              <T v="small" style={{ fontSize: 12 }}>One-time · lifetime access</T>
            </View>
            <Button label="Unlock course" kind="brass" icon="lock" style={{ flex: 1 }} onPress={() => router.push(`/checkout/${c.id}`)} />
          </>
        )}
      </View>
    </View>
  );
}
