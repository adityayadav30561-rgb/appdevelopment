import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { C, F, R, shadow } from '@/theme';
import { useGame } from '@/store/game';
import { COURSES } from '@/data/content';
import { rankForXp } from '@/data/ranks';
import { Icon, IconName } from '@/components/Icon';
import { Avatar, Chip, Rise, Screen, Section, T, Tap } from '@/components/ui';
import { CourseRow, DuelRow, Orders, RankCard, StreakPill, Topo } from '@/components/game';
import { TourTarget, useTour, useTourScroller } from '@/components/Tour';

function ModeTile({ icon, title, sub, onPress, tint, ink, locked }: { icon: IconName; title: string; sub: string; onPress: () => void; tint: string; ink: string; locked?: boolean }) {
  return (
    <Tap onPress={onPress} scale={0.96} style={[{ flex: 1, backgroundColor: C.surface, borderRadius: R.lg, padding: 14, gap: 10, opacity: locked ? 0.7 : 1 }, shadow(1)]}>
      <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: tint, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={locked ? 'lock' : icon} size={21} color={ink} strokeWidth={2.2} />
      </View>
      <View>
        <Text style={{ fontFamily: F.display, fontSize: 18, color: C.ink, textTransform: 'uppercase' }}>{title}</Text>
        <T v="small" style={{ fontSize: 12 }}>{sub}</T>
      </View>
    </Tap>
  );
}

/** Greeting by the phone's clock, refreshed every minute while the screen is open. */
function greetingFor(h: number) {
  if (h < 4) return 'Burning the midnight oil';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  if (h < 22) return 'Good evening';
  return 'Late study tonight';
}

function useHour() {
  const [hour, setHour] = useState(() => new Date().getHours());
  useEffect(() => {
    const t = setInterval(() => setHour(new Date().getHours()), 60_000);
    const onFocus = () => setHour(new Date().getHours());
    if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(t);
      if (typeof window !== 'undefined' && window.removeEventListener) window.removeEventListener('focus', onFocus);
    };
  }, []);
  return hour;
}

export default function Base() {
  const name = useGame((s) => s.name);
  const xp = useGame((s) => s.xp);
  const history = useGame((s) => s.history);
  const done = useGame((s) => s.done);
  const rank = rankForXp(xp);
  const greet = greetingFor(useHour());
  const tourDone = useGame((s) => s.tourDone);
  const streakLost = useGame((s) => s.streakLost);
  const pending = useGame((s) => s.pendingPromotion);
  const scroller = useTourScroller();

  // First visit: walk through the app once the screen has settled.
  useEffect(() => {
    if (tourDone || streakLost || pending) return;
    const t = setTimeout(() => {
      if (useTour.getState().step === null) useTour.getState().start();
    }, 900);
    return () => clearTimeout(t);
  }, [tourDone, streakLost, pending]);
  const continueCourse = COURSES.find((c) => c.lessons.some((l) => done.includes(l.id)) && !c.lessons.every((l) => done.includes(l.id))) ?? COURSES.find((c) => c.id === 'free')!;

  return (
    <Screen scrollRef={scroller.ref} onScroll={scroller.onScroll} scrollEventThrottle={32}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10, gap: 12 }}>
        <Tap onPress={() => router.push('/profile')}>
          <Avatar name={name} size={46} />
        </Tap>
        <View style={{ flex: 1 }}>
          <T v="small">{greet}, Jai Hind</T>
          <Text style={{ fontFamily: F.display, fontSize: 24, color: C.ink, textTransform: 'uppercase' }} numberOfLines={1}>{rank.title} {name.split(' ')[0]}</Text>
        </View>
        <TourTarget id="streak"><StreakPill /></TourTarget>
      </View>

      <Rise delay={40} style={{ paddingHorizontal: 20, marginTop: 16 }}>
        <TourTarget id="rank"><RankCard /></TourTarget>
      </Rise>

      <Rise delay={120} style={{ paddingHorizontal: 20, marginTop: 14 }}>
        <TourTarget id="duel">
        <Tap onPress={() => router.push({ pathname: '/duel/matchmaking', params: { mode: 'quick' } })} haptics="press" scale={0.98} style={[{ borderRadius: R.xl, overflow: 'hidden' }, shadow(2)]}>
          <LinearGradient colors={['#2A2017', '#3A1E19']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 18 }}>
            <Topo color="#E0B84E" opacity={0.09} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#5BD46B' }} />
              <T v="label" style={{ color: '#F2C9C2' }}>Live · random matchmaking</T>
            </View>
            <Text style={{ fontFamily: F.display, fontSize: 38, lineHeight: 40, color: C.white, textTransform: 'uppercase', marginTop: 6 }}>Quick duel</Text>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
              <Chip label="10 questions" bg="rgba(255,255,255,0.12)" color={C.white} />
              <Chip label="60 seconds" bg="rgba(255,255,255,0.12)" color={C.white} icon="clock" />
              <Chip label="Win +40 XP" bg="rgba(224,184,78,0.22)" color={C.brassBright} icon="bolt" />
            </View>
            <View style={{ marginTop: 16, height: 52, borderRadius: R.md, backgroundColor: C.red, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
              <Icon name="duel" size={22} color={C.white} strokeWidth={2.4} />
              <Text style={{ fontFamily: F.display, fontSize: 21, letterSpacing: 0.6, color: C.white, textTransform: 'uppercase' }}>Find opponent</Text>
            </View>
          </LinearGradient>
        </Tap>
        </TourTarget>
      </Rise>

      <Rise delay={180} style={{ paddingHorizontal: 20, marginTop: 12 }}>
        <TourTarget id="modes" style={{ flexDirection: 'row', gap: 10 }}>
        <ModeTile icon="target" title="Practice" sub="Solo drills" tint={C.oliveSoft} ink={C.olive} onPress={() => router.push('/practice')} />
        <ModeTile icon="users" title="Challenge" sub="Friend by code" tint={C.navySoft} ink={C.navy} onPress={() => router.push('/duel')} />
        <ModeTile icon="ranks" title="Ranked" sub={rank.n >= 6 ? 'Rated duels' : 'At Inspector'} tint={C.brassSoft} ink="#7A5408" locked={rank.n < 6} onPress={() => router.push(rank.n >= 6 ? { pathname: '/duel/matchmaking', params: { mode: 'quick' } } : '/rank-ladder')} />
        </TourTarget>
      </Rise>

      <Section title="Today's orders">
        <TourTarget id="orders"><Orders /></TourTarget>
      </Section>

      <Section title="Continue learning" action="Academy" onAction={() => router.push('/academy')}>
        <TourTarget id="learn"><CourseRow c={continueCourse} /></TourTarget>
      </Section>

      {history.length > 0 && (
        <Section title="Recent duels" action="Duel HQ" onAction={() => router.push('/duel')}>
          <View style={[{ marginHorizontal: 20, backgroundColor: C.surface, borderRadius: R.lg, paddingVertical: 4 }, shadow(1)]}>
            {history.slice(0, 3).map((d) => <DuelRow key={d.at} d={d} />)}
          </View>
        </Section>
      )}
    </Screen>
  );
}
