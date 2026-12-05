import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useVideoPlayer, VideoView } from 'expo-video';
import { C, F, R, shadow } from '@/theme';
import { lessonById } from '@/data/content';
import { useGame, XP } from '@/store/game';
import { haptic } from '@/lib/haptics';
import { Icon } from '@/components/Icon';
import { Button, Chip, T, Tap } from '@/components/ui';
import { PdfCard } from '@/components/PdfCard';

// Placeholder clip for the demo; real lectures stream from the course's video host.
const SAMPLE = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';

/** A video lecture: the video, its key notes, and below them the lecture's own PDF. */
export default function Lesson() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const found = lessonById(id ?? '');
  const isDone = useGame((s) => s.done.includes(id ?? ''));
  const owned = useGame((s) => (found ? s.owned.includes(found.course.id) : false));
  const complete = useGame((s) => s.completeLesson);
  const player = useVideoPlayer(SAMPLE, (p) => {
    p.loop = false;
  });
  if (!found) return null;
  const { course: c, lesson, subject: s } = found;
  const idx = s.lessons.indexOf(lesson);
  const unlocked = owned || c.price === 0;
  const next = s.lessons.slice(idx + 1).find((l) => unlocked || l.preview);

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
          <Text style={{ flex: 1, fontFamily: F.display, fontSize: 16, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase' }} numberOfLines={1}>{s.name} · {c.title}</Text>
        </View>
        <VideoView player={player} style={{ width: '100%', aspectRatio: 16 / 9 }} nativeControls contentFit="contain" fullscreenOptions={{ enable: true }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 120, gap: 14 }}>
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
          <Chip label={`Video ${idx + 1} of ${s.lessons.length}`} />
          <Chip label={`${lesson.mins} min`} icon="clock" />
          {isDone && <Chip label="Completed" icon="check" bg={C.greenSoft} color={C.green} />}
        </View>
        <T v="h1">{lesson.title}</T>
        <T v="small">Sample clip in the demo. The batch’s own lecture streams here.</T>

        <View style={{ backgroundColor: C.surface, borderRadius: R.lg, padding: 16, gap: 10, ...shadow(1) }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name="star" size={16} color={C.brass} />
            <T v="h3">Key notes</T>
          </View>
          {lesson.notes.map((n) => (
            <View key={n} style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: s.color, marginTop: 8 }} />
              <T v="body" style={{ flex: 1 }}>{n}</T>
            </View>
          ))}
        </View>

        <View style={{ gap: 8 }}>
          <T v="label">Lecture PDF</T>
          <PdfCard pdf={lesson.pdf} />
        </View>
      </ScrollView>

      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.line, paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 12, gap: 8 }}>
        {!isDone ? (
          <Button label={`Mark complete  +${XP.lesson} XP`} icon="check" onPress={markDone} />
        ) : next ? (
          <Button label="Next video" icon="play" onPress={() => router.replace(`/lesson/${next.id}`)} />
        ) : (
          <Button label={`Back to ${s.name}`} kind="ghost" onPress={() => router.back()} />
        )}
      </View>
    </View>
  );
}
