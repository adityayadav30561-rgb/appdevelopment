import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { C, F, R, shadow } from '@/theme';
import { QUESTIONS, TOPICS } from '@/data/questions';
import { accuracy, useGame } from '@/store/game';
import { Icon } from '@/components/Icon';
import { Rise, Screen, T, Tap } from '@/components/ui';

export default function PracticeHome() {
  const answered = useGame((s) => s.answered);
  const correct = useGame((s) => s.correct);
  const stats = { answered, correct };
  return (
    <Screen title="Practice" kicker="Solo drills · no clock" back>
      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginTop: 6 }}>
        {[
          [String(stats.answered), 'Answered'],
          [`${accuracy(stats)}%`, 'Accuracy'],
          [String(QUESTIONS.length), 'In the bank'],
        ].map(([n, l]) => (
          <View key={l} style={{ flex: 1, backgroundColor: C.surface, borderRadius: R.md, paddingVertical: 12, alignItems: 'center', ...shadow(1) }}>
            <Text style={{ fontFamily: F.display, fontSize: 24, color: C.ink }}>{n}</Text>
            <T v="label" style={{ fontSize: 10 }}>{l}</T>
          </View>
        ))}
      </View>

      <Rise style={{ paddingHorizontal: 20, marginTop: 16 }}>
        <Tap onPress={() => router.push({ pathname: '/practice/[topic]', params: { topic: 'mixed' } })} scale={0.98} style={{ backgroundColor: C.olive, borderRadius: R.lg, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14, ...shadow(2) }}>
          <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="bolt" size={24} color={C.brassBright} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.display, fontSize: 24, color: C.white, textTransform: 'uppercase' }}>Mixed drill</Text>
            <Text style={{ fontFamily: F.body, fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>10 questions from every topic</Text>
          </View>
          <Icon name="chevron" size={20} color="rgba(255,255,255,0.6)" />
        </Tap>
      </Rise>

      <View style={{ paddingHorizontal: 20, marginTop: 12, gap: 10 }}>
        {TOPICS.map((t, i) => (
          <Rise key={t.id} delay={60 * (i + 1)}>
            <Tap onPress={() => router.push({ pathname: '/practice/[topic]', params: { topic: t.id } })} scale={0.98} style={{ backgroundColor: C.surface, borderRadius: R.lg, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 14, ...shadow(1) }}>
              <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: t.soft, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.display, fontSize: 16, color: t.color }}>{t.short}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <T v="title">{t.name}</T>
                <T v="small">{QUESTIONS.filter((q) => q.topic === t.id).length} questions with explanations</T>
              </View>
              <Icon name="chevron" size={20} color={C.faint} />
            </Tap>
          </Rise>
        ))}
      </View>
    </Screen>
  );
}
