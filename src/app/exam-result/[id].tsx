import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, F, R, shadow } from '@/theme';
import { courseById, subjectOf } from '@/data/content';
import { fmtClock, fmtMarks, MARKING, maxMarks, questionsOf, TEST_COURSE, testById, testPdf } from '@/data/tests';
import { useGame } from '@/store/game';
import { Icon } from '@/components/Icon';
import { Button, CountUp, Progress, Screen, T, Tap } from '@/components/ui';
import { PdfCard } from '@/components/PdfCard';

type Filter = 'all' | 'wrong' | 'skipped';

/** Score, section-wise marks for mocks, and a review of every question. */
export default function ExamResult() {
  const { id, at, xp } = useLocalSearchParams<{ id: string; at?: string; xp?: string }>();
  const t = testById(id ?? '');
  const attempts = useGame((s) => (t ? s.tests[t.id] : undefined));
  const [filter, setFilter] = useState<Filter>('all');
  if (!t || !attempts?.length) return null;
  const a = attempts.find((x) => String(x.at) === at) ?? attempts[0];
  const qs = questionsOf(t);
  const max = maxMarks(t);
  const course = courseById(TEST_COURSE)!;
  const pct = Math.max(0, a.score) / max;
  const tone = pct >= 0.7 ? C.green : pct >= 0.4 ? C.brass : C.red;
  const attemptedQs = a.correct + a.wrong;

  const sections = t.kind === 'full'
    ? [...new Set(qs.map((q) => q.subject))].map((sid) => {
        const idx = qs.map((q, k) => (q.subject === sid ? k : -1)).filter((k) => k >= 0);
        const right = idx.filter((k) => a.answers[k] === qs[k].a).length;
        const wrong = idx.filter((k) => a.answers[k] !== null && a.answers[k] !== qs[k].a).length;
        return { name: subjectOf(course, sid)?.name ?? sid, color: subjectOf(course, sid)?.color ?? C.olive, n: idx.length, right, score: right * MARKING.correct + wrong * MARKING.wrong };
      })
    : [];

  const shown = qs.map((q, k) => ({ q, k })).filter(({ q, k }) => (filter === 'all' ? true : filter === 'skipped' ? a.answers[k] === null : a.answers[k] !== null && a.answers[k] !== q.a));

  return (
    <Screen title="Result" kicker={t.title} back>
      <View style={[{ marginHorizontal: 20, marginTop: 6, backgroundColor: C.surface, borderRadius: R.xl, padding: 18 }, shadow(2)]}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <View>
            <T v="label">Score</T>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
              <Text style={{ fontFamily: F.display, fontSize: 54, lineHeight: 58, color: tone }}>{fmtMarks(a.score)}</Text>
              <Text style={{ fontFamily: F.display, fontSize: 22, color: C.muted }}>/ {max}</Text>
            </View>
          </View>
          {!!Number(xp) && <CountUp to={Number(xp)} prefix="+" format={(n) => `${n} XP`} style={{ fontFamily: F.display, fontSize: 26, color: C.brass, marginBottom: 8 }} />}
        </View>
        <Progress pct={pct} color={tone} height={8} style={{ marginTop: 8 }} />
        <View style={{ flexDirection: 'row', marginTop: 16 }}>
          {[[a.correct, 'Right', C.green], [a.wrong, 'Wrong', C.red], [a.skipped, 'Skipped', C.muted], [attemptedQs ? `${Math.round((a.correct / attemptedQs) * 100)}%` : '–', 'Accuracy', C.ink], [fmtClock(a.secs), 'Time', C.ink]].map(([n, l, c]) => (
            <View key={l as string} style={{ flex: 1, alignItems: 'center' }}>
              <Text style={{ fontFamily: F.display, fontSize: 22, color: c as string }}>{n as string}</Text>
              <T v="label" style={{ fontSize: 9 }}>{l as string}</T>
            </View>
          ))}
        </View>
        {a.wrong > 0 && <T v="small" style={{ marginTop: 12, fontSize: 12 }}>Negative marking cost you {fmtMarks(Math.abs(a.wrong * MARKING.wrong))} marks. Leave a question if you can't rule out two options.</T>}
      </View>

      {sections.length > 0 && (
        <View style={[{ marginHorizontal: 20, marginTop: 14, backgroundColor: C.surface, borderRadius: R.lg, padding: 16, gap: 10 }, shadow(1)]}>
          <T v="h3">Section-wise</T>
          {sections.map((s) => (
            <View key={s.name} style={{ gap: 4 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <T v="body" style={{ fontSize: 14 }}>{s.name}</T>
                <Text style={{ fontFamily: F.display, fontSize: 16, color: C.ink }}>{fmtMarks(s.score)}/{s.n * MARKING.correct}</Text>
              </View>
              <Progress pct={s.right / s.n} color={s.color} height={6} />
            </View>
          ))}
        </View>
      )}

      <View style={{ flexDirection: 'row', gap: 10, marginHorizontal: 20, marginTop: 14 }}>
        <Button label="Retake" kind="ghost" size="md" icon="play" style={{ flex: 1 }} onPress={() => router.replace(`/exam/${t.id}`)} />
        <Button label="All tests" kind="light" size="md" style={{ flex: 1 }} onPress={() => router.replace(`/tests/${TEST_COURSE}`)} />
      </View>
      <View style={{ marginHorizontal: 20, marginTop: 14 }}>
        <PdfCard pdf={testPdf(t)} />
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: 20, marginTop: 22, marginBottom: 10 }}>
        <T v="h3">Review</T>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {(['all', 'wrong', 'skipped'] as Filter[]).map((f) => (
            <Tap key={f} onPress={() => setFilter(f)} style={{ paddingHorizontal: 11, height: 30, borderRadius: 15, justifyContent: 'center', backgroundColor: filter === f ? C.olive : C.surfaceAlt }}>
              <Text style={{ fontFamily: F.body, fontSize: 13, fontWeight: '700', color: filter === f ? C.white : C.inkSoft, textTransform: 'capitalize' }}>{f}</Text>
            </Tap>
          ))}
        </View>
      </View>
      <View style={{ marginHorizontal: 20, gap: 10 }}>
        {shown.map(({ q, k }) => {
          const mine = a.answers[k];
          const ok = mine === q.a;
          const edge = mine === null ? C.lineStrong : ok ? C.green : C.red;
          return (
            <View key={q.id} style={[{ backgroundColor: C.surface, borderRadius: R.md, padding: 14, gap: 6, borderLeftWidth: 4, borderLeftColor: edge }, shadow(1)]}>
              <T v="title" style={{ fontSize: 15 }}>{k + 1}. {q.q}</T>
              {mine !== null && !ok && (
                <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                  <Icon name="x" size={15} color={C.red} strokeWidth={2.6} />
                  <T v="body" style={{ fontSize: 14, color: C.red, flex: 1 }}>Your answer: {q.o[mine]}</T>
                </View>
              )}
              <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                <Icon name="check" size={15} color={C.green} strokeWidth={2.6} />
                <T v="body" style={{ fontSize: 14, color: C.green, flex: 1 }}>{mine === null ? 'Skipped. Answer: ' : ''}{q.o[q.a]}</T>
              </View>
              <T v="small">{q.e}</T>
            </View>
          );
        })}
        {shown.length === 0 && <T v="small" style={{ textAlign: 'center', marginTop: 8 }}>Nothing here.</T>}
      </View>
    </Screen>
  );
}
