import React, { useState } from 'react';
import { Platform, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { C, F, R, shadow } from '@/theme';
import { useGame, winRate } from '@/store/game';
import { roomCode } from '@/duel/protocol';
import { Icon } from '@/components/Icon';
import { Button, Card, Rise, Screen, Section, T, Tap } from '@/components/ui';
import { DuelRow, Topo } from '@/components/game';

const Stat = ({ n, label }: { n: string; label: string }) => (
  <View style={{ flex: 1, alignItems: 'center' }}>
    <Text style={{ fontFamily: F.display, fontSize: 26, color: C.white, fontVariant: ['tabular-nums'] }}>{n}</Text>
    <Text style={{ fontFamily: F.body, fontSize: 11, fontWeight: '700', letterSpacing: 1, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase' }}>{label}</Text>
  </View>
);

export default function DuelHQ() {
  const duels = useGame((s) => s.duels);
  const rating = useGame((s) => s.rating);
  const history = useGame((s) => s.history);
  const [code, setCode] = useState('');

  const go = (params: Record<string, string>) => router.push({ pathname: '/duel/matchmaking', params });

  return (
    <Screen title="Duel HQ" kicker="Same questions · fixed time">
      <Rise style={{ paddingHorizontal: 20, marginTop: 8 }}>
        <View style={[{ borderRadius: R.xl, overflow: 'hidden' }, shadow(2)]}>
          <LinearGradient colors={['#2A2017', '#3A1E19']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 18 }}>
            <Topo color="#E0B84E" opacity={0.09} />
            <View style={{ flexDirection: 'row', marginBottom: 16 }}>
              <Stat n={String(duels.played)} label="Duels" />
              <Stat n={String(duels.won)} label="Won" />
              <Stat n={`${winRate(duels)}%`} label="Win rate" />
              <Stat n={String(rating)} label="Rating" />
            </View>
            <Button label="Find opponent" kind="danger" icon="duel" onPress={() => go({ mode: 'quick' })} />
            <Text style={{ fontFamily: F.body, fontSize: 12, color: 'rgba(255,255,255,0.6)', textAlign: 'center', marginTop: 10 }}>
              Matches you with an aspirant online right now. No one around? Spar with a training opponent.
            </Text>
          </LinearGradient>
        </View>
      </Rise>

      <Section title="Challenge a friend">
        <Card style={{ marginHorizontal: 20, gap: 14 }}>
          <T v="body">Create a room and share the 4-digit code. Your friend enters it on their phone and the duel starts for both of you.</T>
          <Button label="Create room" icon="plus" kind="primary" onPress={() => go({ mode: 'room', code: roomCode() })} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TextInput
              value={code}
              onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 4))}
              placeholder="4-digit code"
              keyboardType="number-pad"
              placeholderTextColor={C.faint}
              style={{ flex: 1, minWidth: 0, height: 48, borderRadius: R.md, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.bg, paddingHorizontal: 14, fontFamily: code ? F.display : F.body, fontSize: code ? 24 : 15, letterSpacing: code ? 8 : 0, color: C.ink, ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null) }}
            />
            <Button label="Join" size="md" kind="ghost" disabled={code.length !== 4} onPress={() => go({ mode: 'room', code })} style={{ height: 48 }} />
          </View>
        </Card>
      </Section>

      <Section title="Training ground">
        <Tap onPress={() => go({ mode: 'bot' })} scale={0.98} style={[{ marginHorizontal: 20, backgroundColor: C.surface, borderRadius: R.lg, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }, shadow(1)]}>
          <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: C.oliveSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="target" size={22} color={C.olive} />
          </View>
          <View style={{ flex: 1 }}>
            <T v="title">Spar with a training opponent</T>
            <T v="small">Paced to your rank. Full XP, offline-friendly.</T>
          </View>
          <Icon name="chevron" size={20} color={C.faint} />
        </Tap>
      </Section>

      <Section title="Rules of engagement">
        <Card style={{ marginHorizontal: 20, gap: 12 }}>
          {[
            ['clock', 'Both players get the same 10 questions and 60 seconds.'],
            ['target', 'Most correct answers wins. On a tie, the faster finisher wins.'],
            ['bolt', '+5 XP per correct answer, +40 for a win, up to +15 for speed.'],
            ['shield', 'Losses never cost XP. Rank is earned, never bought.'],
          ].map(([icon, text]) => (
            <View key={text} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <Icon name={icon as any} size={19} color={C.olive} />
              <T v="body" style={{ flex: 1, fontSize: 14 }}>{text}</T>
            </View>
          ))}
        </Card>
      </Section>

      {history.length > 0 && (
        <Section title="Duel log">
          <View style={[{ marginHorizontal: 20, backgroundColor: C.surface, borderRadius: R.lg, paddingVertical: 4 }, shadow(1)]}>
            {history.slice(0, 10).map((d) => <DuelRow key={d.at} d={d} />)}
          </View>
        </Section>
      )}
    </Screen>
  );
}
