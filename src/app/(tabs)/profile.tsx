import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { C, F, R, shadow } from '@/theme';
import { accuracy, useGame, winRate } from '@/store/game';
import { fmt, nextRank, rankForXp, RANKS } from '@/data/ranks';
import { MEDALS } from '@/data/content';
import { forceById } from '@/data/forces';
import { Insignia } from '@/components/Insignia';
import { RibbonBar } from '@/components/Medal';
import { Icon } from '@/components/Icon';
import { Button, Card, Screen, Section, T, Tap } from '@/components/ui';
import { Topo } from '@/components/game';

export default function Profile() {
  const g = useGame();
  const rank = rankForXp(g.xp);
  const next = nextRank(rank);
  const earned = MEDALS.filter((m) => g.medals[m.id]);
  const serviceNo = `VRD-${(g.name.length * 7919 + 4021).toString().padStart(6, '0').slice(-6)}`;

  return (
    <Screen title="Service book" kicker={`CAPF AC aspirant · ${forceById(g.force).abbr}`}>
      <View style={[{ marginHorizontal: 20, marginTop: 8, borderRadius: R.xl, overflow: 'hidden' }, shadow(2)]}>
        <LinearGradient colors={['#EFE6CC', '#E2D5AE']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 18, flexDirection: 'row', gap: 16 }}>
          <Topo color="#7A5408" opacity={0.1} />
          <View style={{ alignItems: 'center' }}>
            <Insignia rank={rank.id} size={70} />
          </View>
          <View style={{ flex: 1, gap: 8 }}>
            {[
              ['Name', `${rank.title} ${g.name}`],
              ['Rank', rank.name],
              ['Service no.', serviceNo],
              ['Total XP', fmt(g.xp)],
            ].map(([k, v]) => (
              <View key={k}>
                <Text style={{ fontFamily: F.body, fontSize: 10, fontWeight: '800', letterSpacing: 1.2, color: '#7A5408', textTransform: 'uppercase' }}>{k}</Text>
                <Text style={{ fontFamily: F.display, fontSize: 19, color: C.ink, textTransform: 'uppercase' }} numberOfLines={1}>{v}</Text>
              </View>
            ))}
          </View>
          <View style={{ position: 'absolute', right: 14, bottom: 14, paddingHorizontal: 8, paddingVertical: 2, borderWidth: 2.5, borderColor: 'rgba(179,54,43,0.7)', borderRadius: 6, transform: [{ rotate: '-8deg' }] }}>
            <Text style={{ fontFamily: F.display, fontSize: 14, color: 'rgba(179,54,43,0.8)', letterSpacing: 1.5 }}>{next ? `TO ${next.abbr}` : 'TOP BRASS'}</Text>
          </View>
        </LinearGradient>
      </View>

      <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 20, marginTop: 12 }}>
        {[
          [String(g.duels.played), 'Duels'],
          [`${winRate(g.duels)}%`, 'Win rate'],
          [`${accuracy(g)}%`, 'Accuracy'],
          [String(g.streak.best), 'Best streak'],
        ].map(([n, l]) => (
          <View key={l} style={{ flex: 1, backgroundColor: C.surface, borderRadius: R.md, paddingVertical: 12, alignItems: 'center', ...shadow(1) }}>
            <Text style={{ fontFamily: F.display, fontSize: 22, color: C.ink }}>{n}</Text>
            <T v="label" style={{ fontSize: 9 }}>{l}</T>
          </View>
        ))}
      </View>

      <Section title="Ribbon rack" action={`${earned.length} of ${MEDALS.length} · See all`} onAction={() => router.push('/medals')}>
        <Tap onPress={() => router.push('/medals')} scale={0.98} style={[{ marginHorizontal: 20, backgroundColor: C.surface, borderRadius: R.lg, padding: 16, alignItems: 'center' }, shadow(1)]}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 3, width: 4 * 52 + 9, justifyContent: 'center' }}>
            {MEDALS.map((m) => <RibbonBar key={m.id} def={m} width={52} locked={!g.medals[m.id]} />)}
          </View>
        </Tap>
      </Section>

      <Section title="Career path" action="Full ladder" onAction={() => router.push('/rank-ladder')}>
        <Card style={{ marginHorizontal: 20 }} onPress={() => router.push('/rank-ladder')}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            {[RANKS[rank.n - 1], RANKS[rank.n], RANKS[6], RANKS[12]].filter((r, i, a) => r && a.indexOf(r) === i).map((r) => (
              <View key={r.id} style={{ alignItems: 'center', gap: 4, opacity: r.n > rank.n ? 0.45 : 1 }}>
                <Insignia rank={r.id} size={r.id === rank.id ? 44 : 34} />
                <Text style={{ fontFamily: F.display, fontSize: 13, color: r.id === rank.id ? C.olive : C.muted }}>{r.abbr}</Text>
              </View>
            ))}
          </View>
        </Card>
      </Section>

      <Section title="Settings">
        <View style={[{ marginHorizontal: 20, backgroundColor: C.surface, borderRadius: R.lg, overflow: 'hidden' }, shadow(1)]}>
          {[
            { icon: 'shield' as const, label: 'Force', sub: forceById(g.force).name, go: () => router.push('/force') },
            { icon: 'flame' as const, label: 'Streak & shields', sub: `${g.streak.count}-day streak · ${g.streak.shields} shield`, go: () => router.push('/streak') },
            { icon: 'book' as const, label: 'My batches', sub: `${g.owned.length} purchased`, go: () => router.push('/academy') },
            { icon: 'target' as const, label: 'Practice', sub: 'Solo drills by topic', go: () => router.push('/practice') },
            { icon: 'signal' as const, label: 'App tour', sub: 'Walk through Vardi again', go: () => { g.setTourDone(false); router.navigate('/(tabs)'); } },
          ].map((r, i) => (
            <Tap key={r.label} onPress={r.go} scale={0.99} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}>
              <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: C.oliveSoft, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={r.icon} size={18} color={C.olive} />
              </View>
              <View style={{ flex: 1 }}>
                <T v="title" style={{ fontSize: 15 }}>{r.label}</T>
                <T v="small" style={{ fontSize: 12 }}>{r.sub}</T>
              </View>
              <Icon name="chevron" size={18} color={C.faint} />
            </Tap>
          ))}
        </View>
      </Section>

      <Section title="Demo controls">
        <Card style={{ marginHorizontal: 20, gap: 10 }} tone="alt">
          <T v="small">For the client walkthrough. Not in the release build.</T>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button label="+500 XP" size="md" kind="light" style={{ flex: 1 }} onPress={() => g.demoXp(500)} />
            <Button label="Miss 2 days" size="md" kind="light" style={{ flex: 1 }} onPress={g.demoMissDays} />
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button label="Promotion" size="md" kind="light" style={{ flex: 1 }} onPress={() => {
              const n = nextRank(rankForXp(g.xp));
              if (n) {
                g.demoXp(n.xp - g.xp);
                router.push('/promotion');
              }
            }} />
            <Button label="Sign out" size="md" kind="light" style={{ flex: 1 }} onPress={() => {
              g.reset();
              router.replace('/onboarding');
            }} />
          </View>
        </Card>
      </Section>
    </Screen>
  );
}
