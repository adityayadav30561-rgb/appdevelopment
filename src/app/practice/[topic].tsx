import React, { useMemo, useRef, useState } from 'react';
import { Animated, Platform, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F, R, shadow } from '@/theme';
import { practiceSet, TopicId, topicById } from '@/data/questions';
import { useGame, XP } from '@/store/game';
import { haptic } from '@/lib/haptics';
import { Icon } from '@/components/Icon';
import { Button, CountUp, Progress, Rise, T, Tap } from '@/components/ui';

const LETTERS = ['A', 'B', 'C', 'D'];
const native = Platform.OS !== 'web';

export default function PracticeSession() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ topic: string; lesson?: string; course?: string; count?: string }>();
  const topicId = (params.topic ?? 'mixed') as TopicId | 'mixed';
  const qs = useMemo(() => practiceSet(topicId, Number(params.count) || 10), [topicId, params.count]);
  const recordAnswer = useGame((s) => s.recordAnswer);
  const gainXp = useGame((s) => s.gainXp);
  const markActive = useGame((s) => s.markActive);
  const completeLesson = useGame((s) => s.completeLesson);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const shownAt = useRef(Date.now());
  const shake = useRef(new Animated.Value(0)).current;

  const topicName = topicId === 'mixed' ? 'Mixed drill' : topicById(topicId).name;
  const q = qs[i];

  const pick = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    const ok = k === q.answer;
    recordAnswer(ok, Date.now() - shownAt.current);
    if (ok) {
      setScore((s) => s + 1);
      haptic.success();
    } else {
      haptic.error();
      Animated.sequence([-1, 1, -1, 0].map((x) => Animated.timing(shake, { toValue: x, duration: 55, useNativeDriver: native }))).start();
    }
  };

  const next = () => {
    if (i + 1 >= qs.length) {
      gainXp(score * XP.correct);
      markActive();
      if (params.lesson && params.course) completeLesson(params.course, params.lesson);
      setFinished(true);
      return;
    }
    setI(i + 1);
    setPicked(null);
    shownAt.current = Date.now();
  };

  if (finished) {
    const pct = Math.round((score / qs.length) * 100);
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + 30, paddingBottom: insets.bottom + 20, paddingHorizontal: 20 }}>
        <Rise style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          <T v="label" style={{ color: C.brass }}>{topicName} complete</T>
          <Text style={{ fontFamily: F.display, fontSize: 96, lineHeight: 100, color: C.ink }}>{score}/{qs.length}</Text>
          <T v="h3" style={{ color: pct >= 80 ? C.green : pct >= 50 ? C.brass : C.red }}>{pct >= 80 ? 'Sharp shooting' : pct >= 50 ? 'Steady progress' : 'Back to the range'}</T>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 10, paddingHorizontal: 18, paddingVertical: 10, borderRadius: R.md, backgroundColor: C.brassSoft }}>
            <CountUp to={score * XP.correct} prefix="+" style={{ fontFamily: F.display, fontSize: 34, color: C.brass }} />
            <Text style={{ fontFamily: F.display, fontSize: 18, color: C.brass }}>XP</Text>
          </View>
          {params.lesson && <T v="small">Lesson marked complete (+{XP.lesson} XP)</T>}
        </Rise>
        <View style={{ gap: 10 }}>
          <Button label="Duel someone now" kind="danger" icon="duel" onPress={() => router.replace({ pathname: '/duel/matchmaking', params: { mode: 'quick' } })} />
          <Button label="Done" kind="ghost" onPress={() => router.back()} />
        </View>
      </View>
    );
  }

  const answered = picked !== null;
  const correct = picked === q.answer;
  const t = topicById(q.topic);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 }}>
        <Tap onPress={() => router.back()} style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="close" size={22} color={C.ink} />
        </Tap>
        <Progress pct={(i + (answered ? 1 : 0)) / qs.length} style={{ flex: 1 }} color={C.olive} height={12} />
        <Text style={{ fontFamily: F.display, fontSize: 18, color: C.ink, width: 44, textAlign: 'right' }}>{i + 1}/{qs.length}</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 140 }}>
        <Animated.View style={{ transform: [{ translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-8, 8] }) }] }}>
          <T v="label" style={{ color: t.color }}>{t.name}</T>
          <Text style={{ fontFamily: F.body, fontSize: 21, lineHeight: 29, fontWeight: '700', color: C.ink, marginTop: 8 }}>{q.q}</Text>
          <View style={{ gap: 10, marginTop: 22 }}>
            {q.options.map((o, k) => {
              const isAns = answered && k === q.answer;
              const isWrong = picked === k && k !== q.answer;
              return (
                <Tap key={k} haptics="none" onPress={() => pick(k)} scale={0.98}
                  style={{ minHeight: 58, borderRadius: R.md, paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: isAns ? C.greenSoft : isWrong ? C.redSoft : C.surface, borderWidth: 2, borderColor: isAns ? C.green : isWrong ? C.red : C.line, opacity: answered && !isAns && !isWrong ? 0.55 : 1 }}>
                  <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: isAns ? C.green : isWrong ? C.red : C.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
                    {isAns ? <Icon name="check" size={18} color={C.white} strokeWidth={3} /> : isWrong ? <Icon name="x" size={18} color={C.white} strokeWidth={3} /> : <Text style={{ fontFamily: F.display, fontSize: 16, color: C.olive }}>{LETTERS[k]}</Text>}
                  </View>
                  <Text style={{ flex: 1, fontFamily: F.body, fontSize: 16, fontWeight: '600', color: C.ink }}>{o}</Text>
                </Tap>
              );
            })}
          </View>
        </Animated.View>
      </ScrollView>

      {answered && (
        <Rise distance={40} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: correct ? C.greenSoft : C.redSoft, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: insets.bottom + 16, gap: 10, ...shadow(3) }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name={correct ? 'check' : 'x'} size={22} color={correct ? C.green : C.red} strokeWidth={3} />
            <Text style={{ fontFamily: F.display, fontSize: 24, color: correct ? '#1E5E28' : '#8A2418', textTransform: 'uppercase' }}>{correct ? 'Correct' : 'Not this time'}</Text>
            {correct && <Text style={{ marginLeft: 'auto', fontFamily: F.display, fontSize: 20, color: C.brass }}>+{XP.correct} XP</Text>}
          </View>
          <Text style={{ fontFamily: F.body, fontSize: 14, lineHeight: 20, color: correct ? '#1E5E28' : '#8A2418' }}>{q.explain}</Text>
          <Button label={i + 1 >= qs.length ? 'Finish' : 'Next question'} kind={correct ? 'primary' : 'danger'} onPress={next} />
        </Rise>
      )}
    </View>
  );
}
