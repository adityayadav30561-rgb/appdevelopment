import React from 'react';
import { Text, View } from 'react-native';
import { C, F, R, shadow } from '@/theme';
import { fmt, RANKS, rankForXp } from '@/data/ranks';
import { useGame, XP } from '@/store/game';
import { Insignia } from '@/components/Insignia';
import { Chip, Progress, Rise, Screen, T } from '@/components/ui';

export default function RankLadder() {
  const xp = useGame((s) => s.xp);
  const cur = rankForXp(xp);

  return (
    <Screen title="Rank ladder" kicker="13 ranks · CAPF pattern" back>
      <T v="body" style={{ paddingHorizontal: 20, marginTop: 4 }}>
        The CAPF pattern: red chevrons on the sleeve up to Head Constable, stars over the red-and-blue strip for subordinate officers, then stars, the State Emblem, and the crossed sword and baton for gazetted officers. Rank is earned, never bought.
      </T>

      <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
        {[...RANKS].reverse().map((r, i) => {
          const reached = xp >= r.xp;
          const isCur = r.id === cur.id;
          const nextR = RANKS[r.n];
          const pct = isCur && nextR ? (xp - r.xp) / (nextR.xp - r.xp) : reached ? 1 : 0;
          const firstGazetted = r.id === 'ac';
          return (
            <Rise key={r.id} delay={i * 30}>
              <View style={{ flexDirection: 'row', gap: 14 }}>
                {/* rail */}
                <View style={{ width: 16, alignItems: 'center' }}>
                  <View style={{ width: 3, flex: 1, backgroundColor: i === 0 ? 'transparent' : RANKS[r.n] && xp >= RANKS[r.n].xp ? C.brass : C.line }} />
                  <View style={{ width: 16, height: 16, borderRadius: 8, borderWidth: 3, borderColor: reached ? C.brass : C.lineStrong, backgroundColor: isCur ? C.brassBright : reached ? C.brass : C.bg }} />
                  <View style={{ width: 3, flex: 1, backgroundColor: i === RANKS.length - 1 ? 'transparent' : reached ? C.brass : C.line }} />
                </View>
                <View style={[{ flex: 1, marginVertical: 5, borderRadius: R.lg, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: isCur ? C.olive : reached ? C.surface : '#F8F6F0' }, isCur ? shadow(2) : shadow(1)]}>
                  <Insignia rank={r.id} size={isCur ? 44 : 36} dim={!reached} />
                  <View style={{ flex: 1, gap: 3 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={{ fontFamily: F.display, fontSize: 19, color: isCur ? C.white : C.ink, textTransform: 'uppercase' }} numberOfLines={1}>{r.name}</Text>
                    </View>
                    <Text style={{ fontFamily: F.body, fontSize: 12, color: isCur ? 'rgba(255,255,255,0.75)' : C.muted }}>{r.abbr} · {fmt(r.xp)} XP · {r.perk}</Text>
                    {isCur && nextR && <Progress pct={pct} color={C.brassBright} track="rgba(255,255,255,0.15)" height={6} style={{ marginTop: 4 }} />}
                  </View>
                  {isCur && <Chip label="You" bg={C.brassBright} color={C.oliveNight} />}
                  {r.gazetted && !isCur && firstGazetted && <Chip label="Gazetted" bg={C.brassSoft} color="#7A5408" />}
                </View>
              </View>
            </Rise>
          );
        })}
      </View>

      <View style={{ marginHorizontal: 20, marginTop: 18, backgroundColor: C.surface, borderRadius: R.lg, padding: 16, gap: 8, ...shadow(1) }}>
        <T v="h3">Earning XP</T>
        {[
          ['Correct answer', `+${XP.correct}`],
          ['Duel win', `+${XP.win}`],
          ['Speed bonus', `up to +${XP.speedMax}`],
          ['Lesson', `+${XP.lesson}`],
          ['Daily order', '+50 to +100'],
          ['Course complete', `+${XP.course}`],
        ].map(([k, v]) => (
          <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <T v="body">{k}</T>
            <Text style={{ fontFamily: F.display, fontSize: 18, color: C.brass }}>{v}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}
