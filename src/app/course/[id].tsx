import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { C, F, R, shadow } from '@/theme';
import { courseById, inr } from '@/data/content';
import { TESTS } from '@/data/tests';
import { useGame, XP } from '@/store/game';
import { Icon } from '@/components/Icon';
import { Avatar, Button, Chip, Progress, T, Tap } from '@/components/ui';
import { Topo } from '@/components/game';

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
              <Text style={{ fontFamily: F.body, fontSize: 12, color: c.price ? 'rgba(255,255,255,0.7)' : C.muted }}>★ {c.rating} · {c.learners.toLocaleString('en-IN')} learners · {c.subjects.length} subjects</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={{ marginHorizontal: 20, marginTop: -14, backgroundColor: C.surface, borderRadius: R.lg, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, ...shadow(2) }}>
          <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: C.brassSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="medal" size={22} color={C.brass} />
          </View>
          <View style={{ flex: 1 }}>
            <T v="label" style={{ color: C.brass }}>Finish the batch</T>
            <T v="title" style={{ fontSize: 14 }}>Scholar medal and +{XP.course} XP</T>
          </View>
          {unlocked && <Text style={{ fontFamily: F.display, fontSize: 18, color: C.olive }}>{count}/{c.lessons.length}</Text>}
        </View>
        {unlocked && count > 0 && <Progress pct={count / c.lessons.length} color={C.olive} style={{ marginHorizontal: 20, marginTop: 12 }} />}

        {c.tests && (
          <Tap onPress={() => router.push(`/tests/${c.id}`)} scale={0.98} style={[{ marginHorizontal: 20, marginTop: 14, borderRadius: R.lg, overflow: 'hidden' }, shadow(2)]}>
            <LinearGradient colors={[C.navy, '#2D4C86']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Topo color="#F6EDD3" opacity={0.1} />
              <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="mock" size={24} color={C.brassBright} />
              </View>
              <View style={{ flex: 1 }}>
                <T v="label" style={{ color: C.brassBright }}>Test series</T>
                <Text style={{ fontFamily: F.display, fontSize: 22, color: C.white, textTransform: 'uppercase' }}>Subject tests and mocks</Text>
                <Text style={{ fontFamily: F.body, fontSize: 12, color: 'rgba(255,255,255,0.75)' }}>{TESTS.filter((t) => t.kind === 'subject').length} subject-wise · {TESTS.filter((t) => t.kind === 'full').length} full-length · in-app and PDF</Text>
              </View>
              <Icon name="chevron" size={18} color="rgba(255,255,255,0.6)" />
            </LinearGradient>
          </Tap>
        )}

        <View style={{ marginHorizontal: 20, marginTop: 22, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <T v="h2">Subjects</T>
          <T v="small">{c.subjects.length} subjects · {c.lessons.length} videos</T>
        </View>
        <View style={{ marginHorizontal: 20, marginTop: 10, gap: 10 }}>
          {c.subjects.map((s) => {
            const n = s.lessons.filter((l) => done.includes(l.id)).length;
            return (
              <Tap key={s.id} onPress={() => router.push(`/subject/${c.id}_${s.id}`)} scale={0.98}
                style={[{ backgroundColor: C.surface, borderRadius: R.lg, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 14 }, shadow(1)]}>
                <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: s.soft, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: F.display, fontSize: 22, color: s.color }}>{s.name.slice(0, 2).toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <T v="label" style={{ fontSize: 10, color: s.color }}>{s.paper}</T>
                  <T v="title" numberOfLines={1}>{s.name}</T>
                  {unlocked && n > 0 ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 3 }}>
                      <Progress pct={n / s.lessons.length} height={5} color={s.color} style={{ flex: 1 }} />
                      <T v="small" style={{ fontSize: 12 }}>{n}/{s.lessons.length}</T>
                    </View>
                  ) : (
                    <T v="small" style={{ fontSize: 12 }}>{s.lessons.length} videos · {s.pdfs.length} PDFs</T>
                  )}
                </View>
                {unlocked ? <Icon name="chevron" size={18} color={C.faint} /> : <Chip label="1 free video" bg={C.greenSoft} color={C.green} />}
              </Tap>
            );
          })}
        </View>
      </ScrollView>

      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.line, paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 12, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        {unlocked ? (
          <Button label={count ? 'Continue learning' : 'Start course'} icon="play" style={{ flex: 1 }} onPress={() => router.push(`/lesson/${nextLesson.id}`)} />
        ) : (
          <>
            <View>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                <Text style={{ fontFamily: F.display, fontSize: 28, color: C.ink }}>{inr(c.price)}</Text>
                {c.mrp && <Text style={{ fontFamily: F.body, fontSize: 13, color: C.faint, textDecorationLine: 'line-through' }}>{inr(c.mrp)}</Text>}
              </View>
              <T v="small" style={{ fontSize: 12 }}>One-time · lifetime access</T>
            </View>
            <Button label="Unlock batch" kind="brass" icon="lock" style={{ flex: 1 }} onPress={() => router.push(`/checkout/${c.id}`)} />
          </>
        )}
      </View>
    </View>
  );
}
