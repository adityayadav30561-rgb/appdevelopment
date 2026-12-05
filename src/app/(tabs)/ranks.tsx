import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { C, F, R, shadow } from '@/theme';
import { ASPIRANTS } from '@/data/content';
import { FORCES, type ForceId } from '@/data/forces';
import { fmt, rankForXp } from '@/data/ranks';
import { useGame } from '@/store/game';
import { Insignia } from '@/components/Insignia';
import { Avatar, Rise, Screen, T, Tap } from '@/components/ui';
import { Icon } from '@/components/Icon';

type Row = { name: string; state: string; xp: number; week: number; me?: boolean; force?: ForceId };

function Podium({ rows, by }: { rows: Row[]; by: 'week' | 'xp' }) {
  const order = [rows[1], rows[0], rows[2]];
  const heights = [96, 128, 76];
  const medals = ['#C9CED4', C.brassBright, '#C27F45'];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 20, gap: 8, marginTop: 10 }}>
      {order.map((r, i) => {
        if (!r) return <View key={i} style={{ flex: 1 }} />;
        const place = i === 1 ? 1 : i === 0 ? 2 : 3;
        return (
          <Rise key={r.name} delay={place * 120} style={{ flex: 1, alignItems: 'center' }}>
            <Avatar name={r.name} size={place === 1 ? 62 : 52} ring={medals[i]} bg={r.me ? C.red : C.olive} />
            <Text style={{ fontFamily: F.body, fontSize: 13, fontWeight: '700', color: C.ink, marginTop: 6 }} numberOfLines={1}>{r.me ? 'You' : r.name.split(' ')[0]}</Text>
            <Text style={{ fontFamily: F.display, fontSize: 15, color: C.muted }}>{fmt(by === 'week' ? r.week : r.xp)}</Text>
            <View style={{ width: '100%', height: heights[i], marginTop: 6, borderTopLeftRadius: 14, borderTopRightRadius: 14, backgroundColor: i === 1 ? C.olive : C.oliveMid, alignItems: 'center', paddingTop: 10, overflow: 'hidden' }}>
              <Text style={{ fontFamily: F.display, fontSize: 36, color: medals[i] }}>{place}</Text>
            </View>
          </Rise>
        );
      })}
    </View>
  );
}

export default function Ranks() {
  const [by, setBy] = useState<'week' | 'xp'>('week');
  const name = useGame((s) => s.name);
  const xp = useGame((s) => s.xp);
  const weekXp = useGame((s) => s.weekXp);
  const rows: Row[] = [...ASPIRANTS.map((a, i) => ({ ...a, force: FORCES[(i * 3) % FORCES.length].id })), { name: name || 'You', state: 'You', xp, week: weekXp, me: true }].sort((a, b) => (by === 'week' ? b.week - a.week : b.xp - a.xp));
  const myPos = rows.findIndex((r) => r.me) + 1;
  const ahead = rows[myPos - 2];
  const gap = ahead ? (by === 'week' ? ahead.week - weekXp : ahead.xp - xp) : 0;

  return (
    <Screen title="Leaderboard" kicker="All India · CAPF aspirants" right={
      <Tap onPress={() => router.push('/rank-ladder')} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, height: 34, borderRadius: 17, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line }}>
        <Icon name="star" size={14} color={C.brass} />
        <Text style={{ fontFamily: F.body, fontSize: 13, fontWeight: '700', color: C.ink }}>Rank ladder</Text>
      </Tap>
    }>
      <View style={{ flexDirection: 'row', marginHorizontal: 20, marginTop: 8, padding: 4, borderRadius: 14, backgroundColor: C.surfaceAlt }}>
        {([['week', 'This week'], ['xp', 'All time']] as const).map(([id, label]) => (
          <Tap key={id} onPress={() => setBy(id)} style={{ flex: 1, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: by === id ? C.surface : 'transparent', ...(by === id ? shadow(1) : {}) }}>
            <Text style={{ fontFamily: F.body, fontSize: 13, fontWeight: '700', color: by === id ? C.ink : C.muted }}>{label}</Text>
          </Tap>
        ))}
      </View>

      <Podium rows={rows.slice(0, 3)} by={by} />

      <View style={{ marginHorizontal: 20, backgroundColor: C.surface, borderRadius: R.lg, overflow: 'hidden', ...shadow(1) }}>
        {rows.slice(3).map((r, i) => {
          const rank = rankForXp(r.xp);
          return (
            <View key={r.name + i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: C.line, backgroundColor: r.me ? C.brassSoft : undefined }}>
              <Text style={{ fontFamily: F.display, fontSize: 17, color: C.muted, width: 24 }}>{i + 4}</Text>
              <View style={{ width: 22, alignItems: 'center' }}>
                <Insignia rank={rank.id} size={20} force={r.force} />
              </View>
              <View style={{ flex: 1 }}>
                <T v="title" style={{ fontSize: 15 }} numberOfLines={1}>{r.me ? `${r.name} (you)` : r.name}</T>
                <T v="small" style={{ fontSize: 12 }}>{rank.abbr}{r.force ? ` · ${r.force.toUpperCase()}` : ''} · {r.state}</T>
              </View>
              <Text style={{ fontFamily: F.display, fontSize: 18, color: C.ink, fontVariant: ['tabular-nums'] }}>{fmt(by === 'week' ? r.week : r.xp)}</Text>
            </View>
          );
        })}
      </View>

      <View style={{ marginHorizontal: 20, marginTop: 14, padding: 14, borderRadius: R.lg, backgroundColor: C.olive, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Text style={{ fontFamily: F.display, fontSize: 32, color: C.brassBright }}>#{myPos}</Text>
        <Text style={{ flex: 1, fontFamily: F.body, fontSize: 14, color: C.white }}>
          {ahead ? `${fmt(gap + 1)} XP to pass ${ahead.name.split(' ')[0]}. One won duel is worth up to 105 XP.` : 'You lead the board. Hold the line.'}
        </Text>
      </View>
    </Screen>
  );
}
