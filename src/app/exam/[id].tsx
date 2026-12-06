import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { C, F, R, shadow } from '@/theme';
import { courseById, subjectOf } from '@/data/content';
import { fmtClock, questionsOf, scoreAttempt, TEST_COURSE, testById } from '@/data/tests';
import { useGame } from '@/store/game';
import { haptic } from '@/lib/haptics';
import { Icon } from '@/components/Icon';
import { Sheet } from '@/components/Sheet';
import { Button, T, Tap } from '@/components/ui';

const LETTERS = ['A', 'B', 'C', 'D'];
const MARKED = '#6A4C8C';

/** The test itself, in exam style: no answers shown until you submit. */
export default function Exam() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const t = testById(id ?? '');
  const qs = useMemo(() => (t ? questionsOf(t) : []), [t]);
  const recordTest = useGame((s) => s.recordTest);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => qs.map(() => null));
  const [marked, setMarked] = useState<boolean[]>(() => qs.map(() => false));
  const [seen, setSeen] = useState<boolean[]>(() => qs.map((_, k) => k === 0));
  const [palette, setPalette] = useState(false);
  const [confirm, setConfirm] = useState<'submit' | 'quit' | null>(null);
  const started = useRef(Date.now());
  const total = (t?.mins ?? 0) * 60;
  const [left, setLeft] = useState(total);
  const done = useRef(false);
  const scroll = useRef<ScrollView>(null);

  const submit = useCallback(() => {
    if (!t || done.current) return;
    done.current = true;
    haptic.success();
    const secs = Math.min(total, Math.round((Date.now() - started.current) / 1000));
    const a = scoreAttempt(t, answers, secs);
    const xp = recordTest(t.id, a);
    router.replace({ pathname: '/exam-result/[id]', params: { id: t.id, at: String(a.at), xp: String(xp) } });
  }, [t, answers, total, recordTest]);

  // Countdown from the start time, so a paused tab can't stretch the clock.
  useEffect(() => {
    const tick = setInterval(() => setLeft(Math.max(0, total - Math.floor((Date.now() - started.current) / 1000))), 500);
    return () => clearInterval(tick);
  }, [total]);
  useEffect(() => {
    if (left === 0 && total > 0) submit();
  }, [left, total, submit]);

  if (!t || !qs.length) return null;
  const q = qs[i];
  const course = courseById(TEST_COURSE)!;
  const section = t.kind === 'full' ? subjectOf(course, q.subject)?.name : undefined;
  const answered = answers.filter((a) => a !== null).length;
  const markedCount = marked.filter(Boolean).length;
  const low = left <= 60;

  const go = (k: number) => {
    setI(k);
    setSeen((s) => s.map((v, j) => v || j === k));
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  const pick = (k: number) => {
    haptic.tap();
    setAnswers((a) => a.map((v, j) => (j === i ? (v === k ? null : k) : v)));
  };
  const toggleMark = () => {
    haptic.tap();
    setMarked((m) => m.map((v, j) => (j === i ? !v : v)));
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style="light" />
      <View style={{ backgroundColor: C.oliveDeep, paddingTop: insets.top }}>
        <View style={{ height: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, gap: 6 }}>
          <Tap onPress={() => setConfirm('quit')} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel="Leave test">
            <Icon name="close" size={22} color={C.white} />
          </Tap>
          <Text numberOfLines={1} style={{ flex: 1, fontFamily: F.display, fontSize: 17, color: C.white, textTransform: 'uppercase' }}>{t.title}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, height: 32, borderRadius: 16, backgroundColor: low ? C.red : 'rgba(255,255,255,0.12)' }}>
            <Icon name="clock" size={15} color={C.white} />
            <Text style={{ fontFamily: F.display, fontSize: 17, color: C.white, fontVariant: ['tabular-nums'] }}>{fmtClock(left)}</Text>
          </View>
          <Tap onPress={() => setPalette(true)} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel="Question palette">
            <Icon name="drill" size={22} color={C.brassBright} />
          </Tap>
        </View>
        <View style={{ height: 3, backgroundColor: 'rgba(255,255,255,0.12)' }}>
          <View style={{ height: 3, width: `${(answered / qs.length) * 100}%`, backgroundColor: C.brassBright }} />
        </View>
      </View>

      <ScrollView ref={scroll} contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 140, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <T v="label">Question {i + 1} of {qs.length}{section ? ` · ${section}` : ''}</T>
          {marked[i] && <T v="label" style={{ color: MARKED }}>Marked for review</T>}
        </View>
        <Text style={{ fontFamily: F.body, fontSize: 19, lineHeight: 27, fontWeight: '600', color: C.ink }}>{q.q}</Text>
        <View style={{ gap: 10 }}>
          {q.o.map((opt, k) => {
            const on = answers[i] === k;
            return (
              <Tap key={k} onPress={() => pick(k)} scale={0.985}
                style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: R.md, backgroundColor: on ? C.oliveSoft : C.surface, borderWidth: 2, borderColor: on ? C.olive : C.line }, on ? null : shadow(1)]}>
                <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: on ? C.olive : C.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: F.display, fontSize: 16, color: on ? C.white : C.inkSoft }}>{LETTERS[k]}</Text>
                </View>
                <Text style={{ flex: 1, fontFamily: F.body, fontSize: 16, lineHeight: 22, color: C.ink }}>{opt}</Text>
              </Tap>
            );
          })}
        </View>
        {answers[i] !== null && <T v="small">Tap your answer again to clear it.</T>}
      </ScrollView>

      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.line, paddingHorizontal: 14, paddingTop: 10, paddingBottom: insets.bottom + 10, flexDirection: 'row', gap: 8 }}>
        <Button label="Prev" kind="ghost" size="md" disabled={i === 0} onPress={() => go(i - 1)} style={{ flex: 1 }} />
        <Button label={marked[i] ? 'Unmark' : 'Review'} kind="light" size="md" icon="star" onPress={toggleMark} style={{ flex: 1.1 }} />
        {i + 1 < qs.length ? (
          <Button label="Next" size="md" onPress={() => go(i + 1)} style={{ flex: 1 }} />
        ) : (
          <Button label="Submit" kind="brass" size="md" onPress={() => setConfirm('submit')} style={{ flex: 1 }} />
        )}
      </View>

      <Sheet open={palette} onClose={() => setPalette(false)}>
        <T v="h2">Question palette</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 8 }}>
          {[[C.olive, 'Answered'], [MARKED, 'Marked'], [C.surfaceAlt, 'Not answered']].map(([c, l]) => (
            <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 14, height: 14, borderRadius: 4, backgroundColor: c, borderWidth: 1, borderColor: C.line }} />
              <T v="small" style={{ fontSize: 12 }}>{l}</T>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
          {qs.map((_, k) => {
            const bg = marked[k] ? MARKED : answers[k] !== null ? C.olive : C.surfaceAlt;
            const fg = marked[k] || answers[k] !== null ? C.white : seen[k] ? C.ink : C.muted;
            return (
              <Tap key={k} onPress={() => { setPalette(false); go(k); }} scale={0.92}
                style={{ width: 44, height: 44, borderRadius: 10, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', borderWidth: k === i ? 2.5 : 0, borderColor: C.brass }}>
                <Text style={{ fontFamily: F.display, fontSize: 17, color: fg }}>{k + 1}</Text>
                {marked[k] && answers[k] !== null && <View style={{ position: 'absolute', right: 4, top: 4, width: 7, height: 7, borderRadius: 4, backgroundColor: C.brassBright }} />}
              </Tap>
            );
          })}
        </View>
        <Button label="Submit test" kind="brass" style={{ marginTop: 18 }} onPress={() => { setPalette(false); setConfirm('submit'); }} />
      </Sheet>

      <Sheet open={confirm !== null} onClose={() => setConfirm(null)}>
        {confirm === 'submit' ? (
          <>
            <T v="h2">Submit the test?</T>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
              {[[answered, 'Answered', C.olive], [markedCount, 'Marked', MARKED], [qs.length - answered, 'Not answered', C.muted]].map(([n, l, c]) => (
                <View key={l as string} style={{ flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: R.md, backgroundColor: C.surfaceAlt }}>
                  <Text style={{ fontFamily: F.display, fontSize: 26, color: c as string }}>{n as number}</Text>
                  <T v="label" style={{ fontSize: 9 }}>{l as string}</T>
                </View>
              ))}
            </View>
            <T v="small" style={{ marginTop: 10 }}>{fmtClock(left)} left. You can't change answers after submitting.</T>
            <View style={{ gap: 10, marginTop: 16 }}>
              <Button label="Submit test" kind="brass" icon="check" onPress={submit} />
              <Button label="Keep going" kind="ghost" onPress={() => setConfirm(null)} />
            </View>
          </>
        ) : (
          <>
            <T v="h2">Leave the test?</T>
            <T v="body" style={{ marginTop: 6 }}>Your answers so far will be lost and this attempt won't count.</T>
            <View style={{ gap: 10, marginTop: 16 }}>
              <Button label="Keep going" onPress={() => setConfirm(null)} />
              <Button label="Leave test" kind="ghost" onPress={() => { done.current = true; router.back(); }} />
            </View>
          </>
        )}
      </Sheet>
    </View>
  );
}
