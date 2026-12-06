import React from 'react';
import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F, R, shadow } from '@/theme';
import { courseById, subjectOf } from '@/data/content';
import { FREE_TEST, fmtClock, fmtMarks, MARKING, maxMarks, TEST_COURSE, testById, testPdf } from '@/data/tests';
import { useGame, XP } from '@/store/game';
import { Icon, type IconName } from '@/components/Icon';
import { Button, Screen, T, Tap } from '@/components/ui';
import { PdfCard } from '@/components/PdfCard';

/** Before a test: the pattern, the marking, past attempts and the paper as a PDF. */
export default function TestIntro() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = testById(id ?? '');
  const attempts = useGame((s) => (t ? s.tests[t.id] : undefined));
  const owned = useGame((s) => s.owned.includes(TEST_COURSE));
  if (!t) return null;
  const course = courseById(TEST_COURSE)!;
  const locked = !owned && course.price > 0 && t.id !== FREE_TEST;
  const sections = [...new Set(t.questions.map((q) => q.split('-')[0]))].map((sid) => subjectOf(course, sid)?.name ?? sid);
  const rules: [IconName, string][] = [
    ['clock', `${t.mins} minutes. The test submits itself when time runs out.`],
    ['check', `+${MARKING.correct} for a right answer, ${MARKING.wrong} for a wrong one, 0 if you leave it.`],
    ['star', 'Mark a question for review and come back to it from the question palette.'],
    ['bolt', `+${XP.correct} XP for each right answer and +${XP.test} XP for finishing, on your first attempt.`],
  ];

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Screen title={t.title} kicker={t.kind === 'full' ? 'Full-length mock' : 'Subject-wise test'} back contentStyle={{ paddingBottom: insets.bottom + 120 }}>
        <View style={{ flexDirection: 'row', gap: 8, marginHorizontal: 20, marginTop: 6 }}>
          {[[String(t.questions.length), 'Questions'], [String(t.mins), 'Minutes'], [String(maxMarks(t)), 'Marks']].map(([n, l]) => (
            <View key={l} style={{ flex: 1, backgroundColor: C.surface, borderRadius: R.md, paddingVertical: 12, alignItems: 'center', ...shadow(1) }}>
              <Text style={{ fontFamily: F.display, fontSize: 26, color: C.ink }}>{n}</Text>
              <T v="label" style={{ fontSize: 9 }}>{l}</T>
            </View>
          ))}
        </View>
        {t.kind === 'full' && <T v="small" style={{ marginHorizontal: 20, marginTop: 10 }}>Sections: {sections.join(' · ')}. A shorter demo of the 125-question Paper I.</T>}

        <View style={{ marginHorizontal: 20, marginTop: 16, backgroundColor: C.surface, borderRadius: R.lg, padding: 16, gap: 12, ...shadow(1) }}>
          <T v="h3">Instructions</T>
          {rules.map(([icon, text]) => (
            <View key={text} style={{ flexDirection: 'row', gap: 10 }}>
              <Icon name={icon} size={18} color={C.olive} />
              <T v="body" style={{ flex: 1, fontSize: 14 }}>{text}</T>
            </View>
          ))}
        </View>

        <View style={{ marginHorizontal: 20, marginTop: 16, gap: 8 }}>
          <T v="label">Question paper and answer key</T>
          <PdfCard pdf={testPdf(t)} locked={locked} onLocked={() => router.push(`/checkout/${TEST_COURSE}`)} />
        </View>

        {!!attempts?.length && (
          <View style={{ marginHorizontal: 20, marginTop: 16, backgroundColor: C.surface, borderRadius: R.lg, overflow: 'hidden', ...shadow(1) }}>
            <T v="h3" style={{ padding: 14, paddingBottom: 6 }}>Your attempts</T>
            {attempts.map((a, i) => (
              <Tap key={a.at} onPress={() => router.push({ pathname: '/exam-result/[id]', params: { id: t.id, at: String(a.at) } })} scale={0.99}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.line }}>
                <Text style={{ fontFamily: F.display, fontSize: 20, color: C.ink, width: 74 }}>{fmtMarks(a.score)}/{maxMarks(t)}</Text>
                <T v="small" style={{ flex: 1, fontSize: 12 }}>{a.correct} right · {a.wrong} wrong · {fmtClock(a.secs)} · {new Date(a.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</T>
                {i === 0 && <T v="label" style={{ color: C.green, fontSize: 10 }}>Latest</T>}
                <Icon name="chevron" size={16} color={C.faint} />
              </Tap>
            ))}
          </View>
        )}
      </Screen>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.line, paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 12 }}>
        {locked ? (
          <Button label="Unlock Genesis Batch" kind="brass" icon="lock" onPress={() => router.push(`/checkout/${TEST_COURSE}`)} />
        ) : (
          <Button label={attempts?.length ? 'Retake test' : 'Start test'} icon="play" onPress={() => router.push(`/exam/${t.id}`)} />
        )}
      </View>
    </View>
  );
}
