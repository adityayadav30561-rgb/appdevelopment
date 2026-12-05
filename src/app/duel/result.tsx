import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { C, F, R } from '@/theme';
import { useGame, XP } from '@/store/game';
import { fmt, rankById, rankProgress } from '@/data/ranks';
import { useDuel } from '@/duel/session';
import { QUESTIONS } from '@/data/questions';
import { Icon } from '@/components/Icon';
import { Insignia } from '@/components/Insignia';
import { Button, CountUp, Progress, Rise, T, Tap } from '@/components/ui';
import { Topo } from '@/components/game';

const native = Platform.OS !== 'web';

function Stamp({ text, color }: { text: string; color: string }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 420, delay: 150, easing: Easing.out(Easing.back(2.2)), useNativeDriver: native }).start();
  }, [v]);
  return (
    <Animated.View style={{ alignSelf: 'center', paddingHorizontal: 18, paddingVertical: 4, borderWidth: 4, borderColor: color, borderRadius: 12, opacity: v,
      transform: [{ rotate: '-6deg' }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [1.8, 1] }) }] }}>
      <Text style={{ fontFamily: F.display, fontSize: 58, lineHeight: 62, letterSpacing: 3, color }}>{text}</Text>
    </Animated.View>
  );
}

/** Brass confetti for a win. */
function Confetti() {
  const pieces = useRef(Array.from({ length: 22 }).map(() => ({ x: Math.random() * 100, d: 600 + Math.random() * 900, r: Math.random() * 360, c: [C.brassBright, '#F06A5B', C.white, '#9FB57A'][Math.floor(Math.random() * 4)], v: new Animated.Value(0) }))).current;
  useEffect(() => {
    pieces.forEach((p) => Animated.timing(p.v, { toValue: 1, duration: 1800 + p.d, delay: p.d / 3, easing: Easing.out(Easing.quad), useNativeDriver: native }).start());
  }, [pieces]);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 420, overflow: 'hidden' }}>
      {pieces.map((p, i) => (
        <Animated.View key={i} style={{ position: 'absolute', left: `${p.x}%`, top: -20, width: 8, height: 14, borderRadius: 2, backgroundColor: p.c,
          opacity: p.v.interpolate({ inputRange: [0, 0.8, 1], outputRange: [1, 1, 0] }),
          transform: [{ translateY: p.v.interpolate({ inputRange: [0, 1], outputRange: [0, 380] }) }, { rotate: p.v.interpolate({ inputRange: [0, 1], outputRange: [`${p.r}deg`, `${p.r + 540}deg`] }) }] }} />
      ))}
    </View>
  );
}

export default function Result() {
  const insets = useSafeAreaInsets();
  const { result, info, answers, mode, room } = useDuel();
  const xp = useGame((s) => s.xp);
  const pending = useGame((s) => s.pendingPromotion);
  const [review, setReview] = useState(false);

  useEffect(() => {
    if (!result || !info) router.replace('/(tabs)');
  }, [result, info]);
  if (!result || !info) return <View style={{ flex: 1, backgroundColor: C.oliveNight }} />;

  const before = xp - result.xp;
  const { cur, next } = rankProgress(xp);
  const fromPct = next ? Math.max(0, (before - cur.xp) / (next.xp - cur.xp)) : 1;
  const toPct = next ? (xp - cur.xp) / (next.xp - cur.xp) : 1;
  const promoted = pending ? rankById(pending) : null;
  const color = result.outcome === 'win' ? C.brassBright : result.outcome === 'loss' ? '#F06A5B' : C.white;
  const rows: [string, number][] = [
    [`${result.me} correct × ${XP.correct}`, result.me * XP.correct],
    ...(result.outcome === 'win' ? ([[result.forfeit ? 'Win (opponent left)' : 'Duel won', XP.win]] as [string, number][]) : []),
    ...(result.outcome === 'draw' && result.me > 0 ? ([['Draw', XP.draw]] as [string, number][]) : []),
    ...(result.speedBonus ? ([['Speed bonus', result.speedBonus]] as [string, number][]) : []),
  ];

  return (
    <View style={{ flex: 1, backgroundColor: C.oliveNight }}>
      <StatusBar style="light" />
      <Topo opacity={0.05} />
      {result.outcome === 'win' && <Confetti />}
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24, paddingHorizontal: 18 }} showsVerticalScrollIndicator={false}>
        <Stamp text={result.outcome === 'win' ? 'VICTORY' : result.outcome === 'loss' ? 'DEFEAT' : 'DRAW'} color={color} />

        <Rise delay={300} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 22 }}>
          <Text style={{ flex: 1, textAlign: 'right', fontFamily: F.display, fontSize: 15, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase' }}>You</Text>
          <Text numberOfLines={1} style={{ fontFamily: F.display, fontSize: 56, color: C.white, fontVariant: ['tabular-nums'], marginHorizontal: 18 }}>{result.me}–{result.them}</Text>
          <Text numberOfLines={1} style={{ flex: 1, fontFamily: F.display, fontSize: 15, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase' }}>{info.opp.name.split(' ')[0]}</Text>
        </Rise>

        <Rise delay={450} style={{ backgroundColor: C.surface, borderRadius: R.xl, padding: 18, marginTop: 22 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <T v="label">XP earned</T>
            <CountUp to={result.xp} prefix="+" style={{ fontFamily: F.display, fontSize: 44, lineHeight: 46, color: C.brass }} />
          </View>
          <View style={{ gap: 6, marginTop: 8 }}>
            {rows.map(([k, v]) => (
              <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <T v="body" style={{ fontSize: 14 }}>{k}</T>
                <Text style={{ fontFamily: F.display, fontSize: 17, color: C.ink }}>+{v}</Text>
              </View>
            ))}
          </View>
          <View style={{ height: 1, backgroundColor: C.line, marginVertical: 14 }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Insignia rank={cur.id} size={34} />
            <View style={{ flex: 1, gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontFamily: F.display, fontSize: 16, color: C.ink }}>{fmt(before)} → {fmt(xp)} XP</Text>
                {next && <T v="small" style={{ fontSize: 12 }}>{next.abbr} at {fmt(next.xp)}</T>}
              </View>
              <ProgressFrom from={promoted ? 0 : fromPct} to={toPct} />
            </View>
          </View>
          {promoted && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, padding: 12, borderRadius: R.md, backgroundColor: C.brassSoft }}>
              <Icon name="star" size={22} color={C.brass} />
              <View style={{ flex: 1 }}>
                <T v="label" style={{ color: '#7A5408' }}>Promoted</T>
                <T v="title">{promoted.name}</T>
              </View>
            </View>
          )}
        </Rise>

        <Rise delay={600} style={{ gap: 10, marginTop: 18 }}>
          {promoted ? (
            <Button label="Claim promotion" kind="brass" icon="star" onPress={() => router.replace('/promotion')} />
          ) : (
            <Button label="Rematch" kind="brass" icon="duel" onPress={() => router.replace({ pathname: '/duel/matchmaking', params: { mode, ...(room ? { code: room } : {}) } })} />
          )}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button label={review ? 'Hide answers' : 'Review answers'} kind="dark" size="md" style={{ flex: 1 }} onPress={() => setReview((r) => !r)} />
            <Button label="Base" kind="dark" size="md" style={{ flex: 1 }} onPress={() => router.replace('/(tabs)')} />
          </View>
        </Rise>

        {review && (
          <View style={{ gap: 8, marginTop: 16 }}>
            {answers.map((a, i) => {
              const q = QUESTIONS.find((x) => x.id === a.qid)!;
              return (
                <View key={a.qid} style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: R.md, padding: 14, gap: 6, borderLeftWidth: 4, borderLeftColor: a.correct ? '#5BC46A' : '#F06A5B' }}>
                  <Text style={{ fontFamily: F.body, fontSize: 14, fontWeight: '700', color: C.white }}>{i + 1}. {q.q}</Text>
                  <Text style={{ fontFamily: F.body, fontSize: 13, color: a.correct ? '#9EE0A6' : '#F6A196' }}>
                    {a.correct ? '✓' : '✗'} {q.options[a.picked]}{!a.correct ? `  ·  Answer: ${q.options[q.answer]}` : ''}  ·  {(a.ms / 1000).toFixed(1)} s
                  </Text>
                  <Text style={{ fontFamily: F.body, fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{q.explain}</Text>
                </View>
              );
            })}
            {answers.length === 0 && <Text style={{ fontFamily: F.body, color: 'rgba(255,255,255,0.6)', textAlign: 'center' }}>No answers this round.</Text>}
          </View>
        )}
        {!review && (
          <Tap onPress={() => router.replace('/(tabs)/ranks')} style={{ alignSelf: 'center', marginTop: 20, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon name="ranks" size={16} color="rgba(255,255,255,0.6)" />
            <Text style={{ fontFamily: F.body, fontSize: 14, fontWeight: '600', color: 'rgba(255,255,255,0.6)' }}>See the leaderboard</Text>
          </Tap>
        )}
      </ScrollView>
    </View>
  );
}

function ProgressFrom({ from, to }: { from: number; to: number }) {
  const [p, setP] = useState(from);
  useEffect(() => {
    const t = setTimeout(() => setP(to), 700);
    return () => clearTimeout(t);
  }, [to]);
  return <Progress pct={p} height={8} />;
}
