import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, F, R, shadow } from '@/theme';
import { courseById, subjectOf } from '@/data/content';
import { FREE_TEST, fmtMarks, maxMarks, TESTS, type Test } from '@/data/tests';
import { useGame } from '@/store/game';
import { Icon } from '@/components/Icon';
import { Chip, Screen, T, Tap } from '@/components/ui';

/** The Genesis Batch test series: subject-wise tests and full-length mocks. */
export default function TestSeries() {
  const { course } = useLocalSearchParams<{ course: string }>();
  const c = courseById(course ?? '');
  const owned = useGame((s) => (c ? s.owned.includes(c.id) : false));
  const [tab, setTab] = useState<'subject' | 'full'>('subject');
  if (!c) return null;
  const list = TESTS.filter((t) => t.kind === tab);

  return (
    <Screen title="Test series" kicker={c.title} back>
      <T v="body" style={{ marginHorizontal: 20 }}>Timed tests in the CAPF AC Paper I format: +2 for a right answer, −0.66 for a wrong one. Take them in the app or download the paper as a PDF.</T>
      <View style={{ flexDirection: 'row', backgroundColor: C.surfaceAlt, borderRadius: 12, padding: 3, marginHorizontal: 20, marginTop: 14, marginBottom: 12 }}>
        {(['subject', 'full'] as const).map((k) => {
          const on = tab === k;
          return (
            <Tap key={k} onPress={() => setTab(k)} scale={0.98} style={[{ flex: 1, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.surface : 'transparent' }, on ? shadow(1) : null]}>
              <Text style={{ fontFamily: F.body, fontSize: 14, fontWeight: '700', color: on ? C.ink : C.muted }}>
                {k === 'subject' ? `Subject-wise (${TESTS.filter((t) => t.kind === 'subject').length})` : `Full-length (${TESTS.filter((t) => t.kind === 'full').length})`}
              </Text>
            </Tap>
          );
        })}
      </View>
      <View style={{ marginHorizontal: 20, gap: 10 }}>
        {list.map((t) => {
          const paid = !owned && c.price > 0;
          return <TestRow key={t.id} t={t} courseId={c.id} locked={paid && t.id !== FREE_TEST} free={paid && t.id === FREE_TEST} />;
        })}
      </View>
    </Screen>
  );
}

function TestRow({ t, locked, free, courseId }: { t: Test; locked: boolean; free: boolean; courseId: string }) {
  const attempts = useGame((s) => s.tests[t.id]);
  const last = attempts?.[0];
  const subj = t.subject ? subjectOf(courseById(courseId)!, t.subject) : undefined;
  const color = subj?.color ?? C.navy;
  const soft = subj?.soft ?? C.navySoft;
  return (
    <Tap onPress={() => (locked ? router.push(`/checkout/${courseId}`) : router.push(`/test/${t.id}`))} scale={0.98}
      style={[{ backgroundColor: C.surface, borderRadius: R.lg, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 14 }, shadow(1)]}>
      <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: soft, alignItems: 'center', justifyContent: 'center' }}>
        {t.kind === 'full' ? <Icon name="mock" size={22} color={color} /> : <Text style={{ fontFamily: F.display, fontSize: 22, color }}>{(subj?.name ?? t.title).slice(0, 2).toUpperCase()}</Text>}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <T v="title" numberOfLines={1}>{t.title}</T>
        <T v="small" style={{ fontSize: 12 }}>{t.questions.length} questions · {t.mins} min · {maxMarks(t)} marks</T>
        {last && (
          <Text style={{ fontFamily: F.body, fontSize: 12, fontWeight: '700', color: C.green, marginTop: 2 }}>
            Last score {fmtMarks(last.score)}/{maxMarks(t)} · {attempts.length} {attempts.length === 1 ? 'attempt' : 'attempts'}
          </Text>
        )}
      </View>
      {locked ? <Icon name="lock" size={18} color={C.faint} /> : free ? <Chip label="Free" bg={C.greenSoft} color={C.green} /> : <Icon name="chevron" size={18} color={C.faint} />}
    </Tap>
  );
}
