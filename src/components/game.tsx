import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { C, F, R, shadow } from '@/theme';
import { fmt, rankById, rankProgress, RankId } from '@/data/ranks';
import { Course, inr } from '@/data/content';
import { topicById } from '@/data/questions';
import { DuelRecord, ORDERS, dayKey, useGame } from '@/store/game';
import { haptic } from '@/lib/haptics';
import { Insignia } from './Insignia';
import { Icon } from './Icon';
import { Chip, Progress, T, Tap } from './ui';

/** Faint contour lines, the survey-map texture used on olive panels. */
export function Topo({ color = '#FFFFFF', opacity = 0.07 }: { color?: string; opacity?: number }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', top: 0, left: 0 }}>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <Path key={i} d={`M-20 ${30 + i * 30} C 60 ${5 + i * 30} 120 ${70 + i * 30} 200 ${40 + i * 30} S 330 ${i * 30} 420 ${35 + i * 30}`} stroke={color} strokeOpacity={opacity} strokeWidth={1.6} fill="none" />
      ))}
    </Svg>
  );
}

export function RankCard({ compact = false }: { compact?: boolean }) {
  const xp = useGame((s) => s.xp);
  const { cur, next, pct, into, span } = rankProgress(xp);
  return (
    <Tap onPress={() => router.push('/rank-ladder')} scale={0.985} style={[{ borderRadius: R.xl, overflow: 'hidden' }, shadow(2)]}>
      <LinearGradient colors={[C.olive, C.oliveDeep]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 18, flexDirection: 'row', gap: 16, alignItems: 'center' }}>
        <Topo />
        <Insignia rank={cur.id} size={compact ? 48 : 58} />
        <View style={{ flex: 1, gap: 4 }}>
          <T v="label" style={{ color: C.brassBright }}>Current rank</T>
          <Text style={{ fontFamily: F.display, fontSize: 26, lineHeight: 27, color: C.white, textTransform: 'uppercase' }}>{cur.name}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
            <Text style={{ fontFamily: F.display, fontSize: 18, color: C.brassBright, fontVariant: ['tabular-nums'] }}>{fmt(xp)} XP</Text>
            {next && <Text style={{ fontFamily: F.body, fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>/ {fmt(next.xp)}</Text>}
          </View>
          <Progress pct={pct} color={C.brassBright} track="rgba(255,255,255,0.14)" height={8} />
          <Text style={{ fontFamily: F.body, fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 }}>
            {next ? `${fmt(span - into)} XP to ${next.name}` : 'Highest rank reached'}
          </Text>
        </View>
      </LinearGradient>
    </Tap>
  );
}

export function StreakPill() {
  const streak = useGame((s) => s.streak);
  const live = streak.last === dayKey();
  return (
    <Tap onPress={() => router.push('/streak')} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 11, height: 34, borderRadius: 17, backgroundColor: live ? '#FCE7C8' : C.surface, borderWidth: 1, borderColor: live ? '#F2C37A' : C.line }}>
      <Icon name="flame" size={17} color={live ? '#E0761F' : C.faint} />
      <Text style={{ fontFamily: F.display, fontSize: 18, color: live ? '#9A4A0B' : C.muted, fontVariant: ['tabular-nums'] }}>{streak.count}</Text>
    </Tap>
  );
}

export function Orders() {
  const orders = useGame((s) => s.orders);
  const claim = useGame((s) => s.claimOrder);
  const today = orders.day === dayKey() ? orders : { progress: {}, claimed: [] as string[] };
  const midnight = new Date();
  midnight.setHours(24, 0, 0, 0);
  const hrs = Math.floor((midnight.getTime() - Date.now()) / 3600000);
  return (
    <View style={[{ marginHorizontal: 20, backgroundColor: C.surface, borderRadius: R.lg, overflow: 'hidden' }, shadow(1)]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6 }}>
        <T v="label">Resets in {hrs}h</T>
        <Chip label="Daily" icon="clock" />
      </View>
      {ORDERS.map((o, i) => {
        const p = Math.min(o.target, (today.progress as Record<string, number>)[o.id] ?? 0);
        const done = p >= o.target;
        const claimed = today.claimed.includes(o.id);
        return (
          <View key={o.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}>
            <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: claimed ? C.greenSoft : C.oliveSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={claimed ? 'check' : o.id === 'win2' ? 'duel' : o.id === 'lesson1' ? 'book' : 'target'} size={18} color={claimed ? C.green : C.olive} strokeWidth={2.3} />
            </View>
            <View style={{ flex: 1, gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <T v="title" style={{ fontSize: 14, textDecorationLine: claimed ? 'line-through' : 'none', color: claimed ? C.muted : C.ink }}>{o.label}</T>
                <Text style={{ fontFamily: F.display, fontSize: 15, color: C.muted }}>{p}/{o.target}</Text>
              </View>
              <Progress pct={p / o.target} height={6} color={done ? C.green : C.brass} />
            </View>
            {done && !claimed ? (
              <Tap haptics="none" onPress={() => { haptic.success(); claim(o.id); }} style={{ paddingHorizontal: 10, height: 32, borderRadius: 10, backgroundColor: C.brassBright, justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.display, fontSize: 15, color: C.oliveNight }}>+{o.xp}</Text>
              </Tap>
            ) : (
              <Text style={{ fontFamily: F.display, fontSize: 15, color: claimed ? C.green : C.brass, width: 42, textAlign: 'right' }}>+{o.xp}</Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

export function CourseCover({ c, size = 60 }: { c: Course; size?: number }) {
  return (
    <LinearGradient colors={c.cover} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: size, height: size, borderRadius: size * 0.24, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <Topo color={c.ink} opacity={0.18} />
      <Text style={{ fontFamily: F.display, fontSize: size * 0.36, color: c.ink, letterSpacing: 0.5 }}>{c.code}</Text>
    </LinearGradient>
  );
}

export function CourseRow({ c }: { c: Course }) {
  const owned = useGame((s) => s.owned.includes(c.id));
  const done = useGame((s) => c.lessons.filter((l) => s.done.includes(l.id)).length);
  const unlocked = owned || c.price === 0;
  return (
    <Tap onPress={() => router.push(`/course/${c.id}`)} scale={0.98} style={[{ marginHorizontal: 20, marginBottom: 10, backgroundColor: C.surface, borderRadius: R.lg, padding: 12, flexDirection: 'row', gap: 14, alignItems: 'center' }, shadow(1)]}>
      <CourseCover c={c} />
      <View style={{ flex: 1, gap: 3 }}>
        <T v="label" style={{ fontSize: 10, color: C.brass }}>CAPF AC · {c.subjects.length} subjects</T>
        <T v="title" numberOfLines={1}>{c.title}</T>
        {unlocked && done > 0 ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 3 }}>
            <Progress pct={done / c.lessons.length} height={5} color={C.olive} style={{ flex: 1 }} />
            <T v="small" style={{ fontSize: 12 }}>{done}/{c.lessons.length}</T>
          </View>
        ) : (
          <T v="small">{c.lessons.length} videos · {c.subjects.length * 2} PDFs · ★ {c.rating}</T>
        )}
      </View>
      {owned ? <Chip label="Owned" bg={C.greenSoft} color={C.green} icon="check" /> : <Chip label={inr(c.price)} bg={c.price ? C.brassSoft : C.greenSoft} color={c.price ? '#7A5408' : C.green} />}
    </Tap>
  );
}

export function DuelRow({ d }: { d: DuelRecord }) {
  const r = rankById(d.oppRank as RankId);
  const color = d.outcome === 'win' ? C.green : d.outcome === 'loss' ? C.red : C.muted;
  const ago = Math.max(1, Math.round((Date.now() - d.at) / 3600000));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 11 }}>
      <View style={{ width: 6, alignSelf: 'stretch', borderRadius: 3, backgroundColor: color }} />
      <View style={{ flex: 1 }}>
        <T v="title" style={{ fontSize: 14 }}>{d.outcome === 'win' ? 'Won' : d.outcome === 'loss' ? 'Lost' : 'Drew'} vs {r.abbr} {d.opp.split(' ')[0]}</T>
        <T v="small" style={{ fontSize: 12 }}>{ago < 24 ? `${ago}h ago` : `${Math.round(ago / 24)}d ago`} · {d.online ? 'Live' : 'Training'}</T>
      </View>
      <Text style={{ fontFamily: F.display, fontSize: 20, color: C.ink, fontVariant: ['tabular-nums'] }}>{d.me}–{d.them}</Text>
      <Text style={{ fontFamily: F.display, fontSize: 15, color: C.brass, width: 44, textAlign: 'right' }}>+{d.xp}</Text>
    </View>
  );
}
