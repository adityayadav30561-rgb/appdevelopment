import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Svg, { Circle } from 'react-native-svg';
import { C, F, R } from '@/theme';
import { useGame } from '@/store/game';
import { rankById, RankId } from '@/data/ranks';
import { topicById } from '@/data/questions';
import { DUEL_QUESTIONS, DUEL_SECONDS, MyAnswer, useDuel } from '@/duel/session';
import type { Progress } from '@/duel/protocol';
import { haptic } from '@/lib/haptics';
import { Icon } from '@/components/Icon';
import { Tap } from '@/components/ui';

const native = Platform.OS !== 'web';
const LETTERS = ['A', 'B', 'C', 'D'];

function TimerRing({ left }: { left: number }) {
  const S = 76, r = 32, c = 2 * Math.PI * r;
  const pct = Math.max(0, left / DUEL_SECONDS);
  const urgent = left <= 10;
  return (
    <View style={{ width: S, height: S, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={S} height={S} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={S / 2} cy={S / 2} r={r} stroke="rgba(255,255,255,0.12)" strokeWidth={6} fill="none" />
        <Circle cx={S / 2} cy={S / 2} r={r} stroke={urgent ? '#F06A5B' : C.brassBright} strokeWidth={6} fill="none" strokeDasharray={`${c}`} strokeDashoffset={c * (1 - pct)} strokeLinecap="round" />
      </Svg>
      <Text style={{ fontFamily: F.display, fontSize: 28, color: urgent ? '#F6A196' : C.white, fontVariant: ['tabular-nums'] }}>{Math.ceil(left)}</Text>
    </View>
  );
}

function Side({ name, rank, score, answered, align, color }: { name: string; rank: RankId; score: number; answered: number; align: 'left' | 'right'; color: string }) {
  const bump = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (score === 0) return;
    bump.setValue(1.35);
    Animated.spring(bump, { toValue: 1, useNativeDriver: native, bounciness: 14 }).start();
  }, [score, bump]);
  return (
    <View style={{ flex: 1, alignItems: align === 'left' ? 'flex-start' : 'flex-end' }}>
      <Text style={{ fontFamily: F.display, fontSize: 14, letterSpacing: 0.8, color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase' }} numberOfLines={1}>
        {rankById(rank).abbr} {name}
      </Text>
      <Animated.Text style={{ fontFamily: F.display, fontSize: 46, lineHeight: 50, color, fontVariant: ['tabular-nums'], transform: [{ scale: bump }] }}>{score}</Animated.Text>
      <View style={{ gap: 3, flexDirection: align === 'left' ? 'row' : 'row-reverse' }}>
        {Array.from({ length: DUEL_QUESTIONS }).map((_, i) => (
          <View key={i} style={{ width: 9, height: 4, borderRadius: 2, backgroundColor: i < answered ? color : 'rgba(255,255,255,0.15)' }} />
        ))}
      </View>
    </View>
  );
}

export default function Match() {
  const insets = useSafeAreaInsets();
  const { info, questions, feed } = useDuel();
  const opp = useDuel((s) => s.opp);
  const oppLeft = useDuel((s) => s.oppLeft);
  const recordAnswer = useGame((s) => s.recordAnswer);
  const recordDuel = useGame((s) => s.recordDuel);

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [left, setLeft] = useState(DUEL_SECONDS);
  const [ticker, setTicker] = useState('');
  const me = useRef<Progress>({ answered: 0, correct: 0, lastCorrectMs: 0, done: false });
  const answers = useRef<MyAnswer[]>([]);
  const shownAt = useRef(Date.now());
  const ended = useRef(false);
  const card = useRef(new Animated.Value(1)).current;
  const tickerV = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;

  // No match in memory (e.g. the page was reloaded): go home.
  useEffect(() => {
    if (!info) router.replace('/(tabs)');
  }, [info]);

  const finish = useCallback(() => {
    if (ended.current || !info) return;
    ended.current = true;
    me.current.done = true;
    feed?.send({ ...me.current });
    const grace = info.online ? 1200 : 0;
    setTimeout(() => {
      const o = useDuel.getState().opp;
      const forfeit = useDuel.getState().oppLeft && !o.done;
      const mine = me.current;
      let outcome: 'win' | 'loss' | 'draw' =
        forfeit ? 'win' :
        mine.correct > o.correct ? 'win' : mine.correct < o.correct ? 'loss' :
        mine.correct === 0 ? 'draw' :
        mine.lastCorrectMs < o.lastCorrectMs ? 'win' : mine.lastCorrectMs > o.lastCorrectMs ? 'loss' : 'draw';
      const avg = mine.answered ? Math.min(DUEL_SECONDS * 1000, Date.now() - info.startAt) / mine.answered : 9999;
      const speedBonus = Math.max(0, Math.min(15, Math.round((15 * (6500 - avg)) / 4500)));
      const xp = recordDuel({ opp: info.opp.name, oppRank: info.opp.rank as RankId, me: mine.correct, them: o.correct, outcome, online: info.online, speedBonus });
      useDuel.setState({ answers: answers.current, result: { me: mine.correct, them: o.correct, outcome, xp, speedBonus: outcome === 'win' ? speedBonus : 0, forfeit } });
      outcome === 'win' ? haptic.success() : haptic.error();
      useDuel.getState().teardown();
      router.replace('/duel/result');
    }, grace);
  }, [info, feed, recordDuel]);

  // Clock
  useEffect(() => {
    if (!info) return;
    const t = setInterval(() => {
      const l = DUEL_SECONDS - (Date.now() - info.startAt) / 1000;
      setLeft(Math.max(0, l));
      if (l <= 10 && l > 9.85) haptic.press();
      if (l <= 0) finish();
    }, 100);
    return () => clearInterval(t);
  }, [info, finish]);

  // Both done, or the opponent walked away
  useEffect(() => {
    if (me.current.done && opp.done) finish();
  }, [opp.done, finish]);
  useEffect(() => {
    if (oppLeft) finish();
  }, [oppLeft, finish]);

  // Opponent ticker
  const lastOpp = useRef(0);
  const lastOppCorrect = useRef(0);
  useEffect(() => {
    if (opp.answered > lastOpp.current && info) {
      const ok = opp.correct > lastOppCorrect.current;
      lastOpp.current = opp.answered;
      lastOppCorrect.current = opp.correct;
      setTicker(`${info.opp.name.split(' ')[0]} ${ok ? 'scored on' : 'missed'} Q${opp.answered}`);
      tickerV.setValue(0);
      Animated.sequence([
        Animated.timing(tickerV, { toValue: 1, duration: 200, useNativeDriver: native }),
        Animated.delay(1300),
        Animated.timing(tickerV, { toValue: 0, duration: 300, useNativeDriver: native }),
      ]).start();
    }
  }, [opp, info, tickerV]);

  if (!info || !questions.length) return <View style={{ flex: 1, backgroundColor: C.oliveNight }} />;
  const q = questions[Math.min(idx, questions.length - 1)];
  const topic = topicById(q.topic);
  const allDone = me.current.done || idx >= questions.length;

  const pick = (i: number) => {
    if (picked !== null || ended.current) return;
    const ms = Date.now() - shownAt.current;
    const ok = i === q.answer;
    setPicked(i);
    answers.current.push({ qid: q.id, picked: i, correct: ok, ms });
    recordAnswer(ok, ms);
    me.current.answered += 1;
    if (ok) {
      me.current.correct += 1;
      me.current.lastCorrectMs = Date.now() - info.startAt;
      haptic.success();
    } else {
      haptic.error();
      Animated.sequence([-1, 1, -1, 0].map((x) => Animated.timing(shake, { toValue: x, duration: 55, useNativeDriver: native }))).start();
    }
    if (me.current.answered >= questions.length) me.current.done = true;
    feed?.send({ ...me.current });
    setTimeout(() => {
      if (me.current.done) {
        setIdx(questions.length);
        if (useDuel.getState().opp.done) finish();
        return;
      }
      Animated.timing(card, { toValue: 0, duration: 120, useNativeDriver: native }).start(() => {
        setIdx((n) => n + 1);
        setPicked(null);
        shownAt.current = Date.now();
        Animated.timing(card, { toValue: 1, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: native }).start();
      });
    }, ok ? 420 : 750);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.oliveNight, paddingTop: insets.top + 6, paddingBottom: insets.bottom + 14 }}>
      <StatusBar style="light" />
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, gap: 10 }}>
        <Side name="You" rank={info.me.rank as RankId} score={me.current.correct} answered={me.current.answered} align="left" color={C.brassBright} />
        <TimerRing left={left} />
        <Side name={info.opp.name.split(' ')[0]} rank={info.opp.rank as RankId} score={opp.correct} answered={opp.answered} align="right" color="#F06A5B" />
      </View>

      <View style={{ height: 30, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={{ opacity: tickerV, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, height: 26, borderRadius: 13, backgroundColor: 'rgba(240,106,91,0.16)' }}>
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#F06A5B' }} />
          <Text style={{ fontFamily: F.body, fontSize: 12, fontWeight: '700', color: '#F6C2BA' }}>{ticker}</Text>
        </Animated.View>
      </View>

      {allDone ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30, gap: 10 }}>
          <Icon name="shield" size={54} color={C.brassBright} />
          <Text style={{ fontFamily: F.display, fontSize: 32, color: C.white, textTransform: 'uppercase' }}>Holding position</Text>
          <Text style={{ fontFamily: F.body, fontSize: 15, color: 'rgba(255,255,255,0.65)', textAlign: 'center' }}>
            All {questions.length} answered: {me.current.correct} correct. Waiting for {info.opp.name.split(' ')[0]} or the clock.
          </Text>
        </View>
      ) : (
        <Animated.View style={{ flex: 1, paddingHorizontal: 16, opacity: card, transform: [{ translateX: card.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) }, { translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-8, 8] }) }] }}>
          <View style={{ backgroundColor: C.surface, borderRadius: R.xl, padding: 18, gap: 10, marginTop: 4 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ paddingHorizontal: 9, height: 24, borderRadius: 12, backgroundColor: topic.soft, justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.body, fontSize: 11, fontWeight: '800', letterSpacing: 1, color: topic.color, textTransform: 'uppercase' }}>{topic.name}</Text>
              </View>
              <Text style={{ fontFamily: F.display, fontSize: 18, color: C.muted }}>Q {idx + 1} / {questions.length}</Text>
            </View>
            <Text style={{ fontFamily: F.body, fontSize: 19, lineHeight: 26, fontWeight: '700', color: C.ink }}>{q.q}</Text>
          </View>
          <View style={{ gap: 10, marginTop: 14 }}>
            {q.options.map((o, i) => {
              const isAns = picked !== null && i === q.answer;
              const isWrong = picked === i && i !== q.answer;
              const dim = picked !== null && !isAns && !isWrong;
              return (
                <Tap key={i} haptics="none" onPress={() => pick(i)} scale={0.97}
                  style={{ minHeight: 56, borderRadius: R.md, paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 12,
                    backgroundColor: isAns ? C.green : isWrong ? C.red : 'rgba(255,255,255,0.08)', borderWidth: 1.5,
                    borderColor: isAns ? '#5BC46A' : isWrong ? '#E2675A' : 'rgba(255,255,255,0.14)', opacity: dim ? 0.4 : 1 }}>
                  <View style={{ width: 30, height: 30, borderRadius: 9, backgroundColor: isAns || isWrong ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}>
                    {isAns ? <Icon name="check" size={18} color={C.white} strokeWidth={3} /> : isWrong ? <Icon name="x" size={18} color={C.white} strokeWidth={3} /> : <Text style={{ fontFamily: F.display, fontSize: 16, color: C.brassBright }}>{LETTERS[i]}</Text>}
                  </View>
                  <Text style={{ flex: 1, fontFamily: F.body, fontSize: 16, fontWeight: '600', color: C.white }}>{o}</Text>
                </Tap>
              );
            })}
          </View>
        </Animated.View>
      )}
    </View>
  );
}
