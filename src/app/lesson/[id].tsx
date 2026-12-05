import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useVideoPlayer, VideoView } from 'expo-video';
import { C, F, R, shadow } from '@/theme';
import { courseById } from '@/data/content';
import { topicById } from '@/data/questions';
import { useGame, XP } from '@/store/game';
import { haptic } from '@/lib/haptics';
import { Icon } from '@/components/Icon';
import { Button, Chip, T, Tap } from '@/components/ui';

// Placeholder clip for the demo; real lectures stream from the course's video host.
const SAMPLE = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';

const NOTES: Record<string, string[]> = {
  english: ['Read the question twice before you plan.', 'Keep one idea per paragraph.', 'Leave two minutes to proofread.'],
  reasoning: ['Write the alphabet positions once at the top of your sheet.', 'For series, check differences first, then ratios.', 'Draw family trees; never solve relations in your head.'],
  gk: ['Link every fact to a date or a place.', 'Revise the same capsule on day 1, 3 and 7.', 'Make a one-page sheet per force: raised, HQ, borders.'],
  quant: ['Memorise squares to 30 and cubes to 15.', 'Convert km/h to m/s by multiplying by 5/18.', 'Estimate first, then calculate.'],
};

export default function Lesson() {
  const insets = useSafeAreaInsets();
  const { id, course } = useLocalSearchParams<{ id: string; course: string }>();
  const c = courseById(course ?? '');
  const lesson = c?.lessons.find((l) => l.id === id);
  const isDone = useGame((s) => s.done.includes(id ?? ''));
  const complete = useGame((s) => s.completeLesson);
  const player = useVideoPlayer(lesson?.kind === 'video' ? SAMPLE : null, (p) => {
    p.loop = false;
  });
  if (!c || !lesson) return null;
  const idx = c.lessons.indexOf(lesson);
  const next = c.lessons[idx + 1];
  const topic = topicById(c.topic);

  const markDone = () => {
    haptic.success();
    complete(c.id, lesson.id);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar style="light" />
      <View style={{ backgroundColor: '#000', paddingTop: insets.top }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, height: 44 }}>
          <Tap onPress={() => router.back()} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="back" size={22} color={C.white} strokeWidth={2.4} />
          </Tap>
          <Text style={{ flex: 1, fontFamily: F.display, fontSize: 16, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase' }} numberOfLines={1}>{c.title}</Text>
        </View>
        {lesson.kind === 'video' ? (
          <VideoView player={player} style={{ width: '100%', aspectRatio: 16 / 9 }} nativeControls contentFit="contain" fullscreenOptions={{ enable: true }} />
        ) : (
          <View style={{ width: '100%', aspectRatio: 16 / 9, backgroundColor: C.oliveDeep, alignItems: 'center', justifyContent: 'center', gap: 10 }}>
            <Icon name={lesson.kind === 'mock' ? 'mock' : 'drill'} size={44} color={C.brassBright} />
            <Text style={{ fontFamily: F.display, fontSize: 26, color: C.white, textTransform: 'uppercase' }}>{lesson.kind === 'mock' ? 'Timed mock' : '10-question drill'}</Text>
          </View>
        )}
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 120, gap: 14 }}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Chip label={`Lesson ${idx + 1} of ${c.lessons.length}`} />
          <Chip label={`${lesson.mins} min`} icon="clock" />
          {isDone && <Chip label="Completed" icon="check" bg={C.greenSoft} color={C.green} />}
        </View>
        <T v="h1">{lesson.title}</T>
        {lesson.kind === 'video' ? (
          <>
            <T v="small">Sample clip in the demo. Each course’s own lectures stream here.</T>
            <View style={{ backgroundColor: C.surface, borderRadius: R.lg, padding: 16, gap: 10, ...shadow(1) }}>
              <T v="h3">Key notes</T>
              {(NOTES[c.topic] ?? NOTES.reasoning).map((n) => (
                <View key={n} style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: C.brass, marginTop: 8 }} />
                  <T v="body" style={{ flex: 1 }}>{n}</T>
                </View>
              ))}
            </View>
          </>
        ) : (
          <T v="body">Ten {topic.name.toLowerCase()} questions with explanations. Finish the drill to complete this lesson.</T>
        )}
      </ScrollView>

      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.line, paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 12, gap: 8 }}>
        {lesson.kind !== 'video' && !isDone ? (
          <Button label="Start drill" icon="target" onPress={() => router.push({ pathname: '/practice/[topic]', params: { topic: c.topic, lesson: lesson.id, course: c.id, count: lesson.kind === 'mock' ? '15' : '10' } })} />
        ) : !isDone ? (
          <Button label={`Mark complete  +${XP.lesson} XP`} icon="check" onPress={markDone} />
        ) : next ? (
          <Button label="Next lesson" icon="play" onPress={() => router.replace({ pathname: '/lesson/[id]', params: { id: next.id, course: c.id } })} />
        ) : (
          <Button label="Back to course" kind="ghost" onPress={() => router.back()} />
        )}
      </View>
    </View>
  );
}
