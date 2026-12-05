import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { C, F, R, shadow } from '@/theme';
import { subjectByKey } from '@/data/content';
import { useGame } from '@/store/game';
import { Icon } from '@/components/Icon';
import { Button, Chip, Progress, T, Tap } from '@/components/ui';
import { Topo } from '@/components/game';
import { PdfCard } from '@/components/PdfCard';

/** A subject inside a batch: its videos, and the complete-subject PDFs. */
export default function SubjectScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const found = subjectByKey(id ?? '');
  const owned = useGame((s) => (found ? s.owned.includes(found.course.id) : false));
  const done = useGame((s) => s.done);
  const [tab, setTab] = useState<'videos' | 'pdfs'>('videos');
  if (!found) return null;
  const { course: c, subject: s } = found;
  const unlocked = owned || c.price === 0;
  const count = s.lessons.filter((l) => done.includes(l.id)).length;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + (unlocked ? 40 : 120) }} showsVerticalScrollIndicator={false} stickyHeaderIndices={[1]}>
        <View style={{ backgroundColor: s.soft, paddingTop: insets.top + 6, paddingHorizontal: 20, paddingBottom: 20, overflow: 'hidden' }}>
          <Topo color={s.color} opacity={0.12} />
          <Tap onPress={() => router.back()} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.06)', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="back" size={22} color={s.color} strokeWidth={2.4} />
          </Tap>
          <T v="label" style={{ color: s.color, marginTop: 14 }}>{c.title} · {s.paper}</T>
          <Text style={{ fontFamily: F.display, fontSize: 38, lineHeight: 40, color: C.ink, textTransform: 'uppercase', marginTop: 4 }}>{s.name}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 }}>
            <Progress pct={count / s.lessons.length} height={6} color={s.color} track="rgba(0,0,0,0.08)" style={{ flex: 1 }} />
            <T v="small" style={{ fontSize: 12 }}>{count}/{s.lessons.length} watched</T>
          </View>
        </View>

        <View style={{ backgroundColor: C.bg, paddingHorizontal: 20, paddingVertical: 12 }}>
          <View style={{ flexDirection: 'row', backgroundColor: C.surfaceAlt, borderRadius: 12, padding: 3 }}>
            {(['videos', 'pdfs'] as const).map((k) => {
              const on = tab === k;
              return (
                <Tap key={k} onPress={() => setTab(k)} scale={0.98} style={[{ flex: 1, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6, backgroundColor: on ? C.surface : 'transparent' }, on ? shadow(1) : null]}>
                  <Icon name={k === 'videos' ? 'video' : 'book'} size={16} color={on ? C.ink : C.muted} />
                  <Text style={{ fontFamily: F.body, fontSize: 14, fontWeight: '700', color: on ? C.ink : C.muted }}>{k === 'videos' ? `Videos (${s.lessons.length})` : `PDFs (${s.pdfs.length})`}</Text>
                </Tap>
              );
            })}
          </View>
        </View>

        {tab === 'videos' ? (
          <View style={{ marginHorizontal: 20, backgroundColor: C.surface, borderRadius: R.lg, overflow: 'hidden', ...shadow(1) }}>
            {s.lessons.map((l, i) => {
              const open = unlocked || l.preview;
              const isDone = done.includes(l.id);
              return (
                <Tap key={l.id} onPress={() => (open ? router.push(`/lesson/${l.id}`) : router.push(`/checkout/${c.id}`))} scale={0.99}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: isDone ? C.green : open ? s.soft : C.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name={isDone ? 'check' : open ? 'play' : 'lock'} size={18} color={isDone ? C.white : open ? s.color : C.faint} strokeWidth={2.2} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <T v="title" style={{ fontSize: 15, color: open ? C.ink : C.muted }}>{String(i + 1).padStart(2, '0')} · {l.title}</T>
                    <T v="small" style={{ fontSize: 12 }}>Video · {l.mins} min · notes and PDF</T>
                  </View>
                  {l.preview && !unlocked ? <Chip label="Free preview" bg={C.greenSoft} color={C.green} /> : <Icon name="chevron" size={18} color={C.faint} />}
                </Tap>
              );
            })}
          </View>
        ) : (
          <View style={{ marginHorizontal: 20, gap: 12 }}>
            <T v="small">Complete-subject PDFs. Each video also has its own notes PDF under the video.</T>
            {s.pdfs.map((p) => <PdfCard key={p.name} pdf={p} locked={!unlocked} onLocked={() => router.push(`/checkout/${c.id}`)} />)}
          </View>
        )}

        <Tap onPress={() => router.push({ pathname: '/practice/[topic]', params: { topic: s.practice } })} scale={0.98}
          style={[{ marginHorizontal: 20, marginTop: 16, backgroundColor: C.oliveDeep, borderRadius: R.lg, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }, shadow(1)]}>
          <Icon name="target" size={24} color={C.brassBright} />
          <View style={{ flex: 1 }}>
            <T v="title" style={{ color: C.white }}>Practise {s.name} MCQs</T>
            <T v="small" style={{ color: 'rgba(255,255,255,0.65)' }}>10 questions with explanations</T>
          </View>
          <Icon name="chevron" size={18} color="rgba(255,255,255,0.5)" />
        </Tap>
      </ScrollView>

      {!unlocked && (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.line, paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 12 }}>
          <Button label={`Unlock ${c.title}`} kind="brass" icon="lock" onPress={() => router.push(`/checkout/${c.id}`)} />
        </View>
      )}
    </View>
  );
}
