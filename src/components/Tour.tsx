import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Text, useWindowDimensions, View, type ScrollView } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { create } from 'zustand';
import { usePathname } from 'expo-router';
import { C, F, R, shadow } from '@/theme';
import { useGame } from '@/store/game';
import { rankForXp } from '@/data/ranks';
import { forceById } from '@/data/forces';
import { haptic } from '@/lib/haptics';
import { Button, T, Tap } from './ui';

/**
 * First-run walkthrough of the home screen: dims the app, cuts a spotlight around one
 * section at a time and explains it. Sections opt in with <TourTarget id="…">.
 */

type Step = { target?: string; title: string; body: string; scroll?: boolean };

const STEPS = (name: string, force: string): Step[] => [
  { title: `Welcome, ${name}`, body: `This is your base. A one-minute tour of how Vardi gets you from Constable to DG in ${force}.` },
  { target: 'rank', scroll: true, title: 'Your rank', body: 'Every right answer, duel win and lecture earns XP. Cross the line and you are promoted, with a ceremony and new insignia.' },
  { target: 'streak', scroll: true, title: 'Daily streak', body: 'Study or duel every day to keep the flame alive. Miss a day and it breaks, unless you spend a streak shield.' },
  { target: 'duel', scroll: true, title: 'Live 1v1 duel', body: 'Get matched with an aspirant who is online right now. Same 10 questions, 60 seconds. Most right answers wins.' },
  { target: 'modes', scroll: true, title: 'More ways to play', body: 'Solo practice by subject, a private duel with a friend by room code, and ranked duels once you reach Inspector.' },
  { target: 'orders', scroll: true, title: "Today's orders", body: 'Three small tasks every day for bonus XP. They reset at midnight.' },
  { target: 'learn', scroll: true, title: 'Continue learning', body: 'Pick up your batch where you left off: videos with key notes and a PDF for every lecture.' },
  { target: 'tab-academy', title: 'Academy', body: 'Genesis, Articulate and the two free batches. Open a batch for its subjects, then videos and complete-subject PDFs.' },
  { target: 'tab-duel', title: 'Duel HQ', body: 'Quick duels, private rooms by code and your duel record.' },
  { target: 'tab-ranks', title: 'Leaderboard', body: 'Weekly and all-time rankings of aspirants, and the full rank ladder.' },
  { target: 'tab-profile', title: 'Service book', body: 'Your medals, ribbon rack, career path and force. You can replay this tour from here.' },
];

type Box = { x: number; y: number; w: number; h: number };

type TourState = {
  step: number | null;
  targets: Record<string, View | null>;
  scroller: { ref: React.RefObject<ScrollView | null>; y: number } | null;
  start: () => void;
  stop: () => void;
  go: (n: number) => void;
};

export const useTour = create<TourState>((set) => ({
  step: null,
  targets: {},
  scroller: null,
  start: () => set({ step: 0 }),
  stop: () => set({ step: null }),
  go: (n) => set({ step: n }),
}));

/** Marks a section the tour can spotlight. */
export function TourTarget({ id, children, style }: { id: string; children: React.ReactNode; style?: object }) {
  const ref = useRef<View>(null);
  useEffect(() => {
    useTour.getState().targets[id] = ref.current;
    return () => {
      if (useTour.getState().targets[id] === ref.current) delete useTour.getState().targets[id];
    };
  }, [id]);
  return (
    <View ref={ref} collapsable={false} style={style}>
      {children}
    </View>
  );
}

/** Lets the tour scroll the home screen to each section. Call from the screen that owns the ScrollView. */
export function useTourScroller() {
  const ref = useRef<ScrollView>(null);
  useEffect(() => {
    useTour.setState({ scroller: { ref, y: 0 } });
    return () => useTour.setState({ scroller: null });
  }, []);
  const onScroll = useCallback((e: { nativeEvent: { contentOffset: { y: number } } }) => {
    const s = useTour.getState().scroller;
    if (s) s.y = e.nativeEvent.contentOffset.y;
  }, []);
  return { ref, onScroll };
}

const measure = (v: View | null | undefined) =>
  new Promise<Box | null>((resolve) => {
    if (!v) return resolve(null);
    v.measureInWindow((x, y, w, h) => resolve(w || h ? { x, y, w, h } : null));
  });

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function TourOverlay() {
  const step = useTour((s) => s.step);
  const go = useTour((s) => s.go);
  const stop = useTour((s) => s.stop);
  const setTourDone = useGame((s) => s.setTourDone);
  const name = useGame((s) => s.name);
  const xp = useGame((s) => s.xp);
  const force = useGame((s) => s.force);
  const path = usePathname();
  const root = useRef<View>(null);
  const { width: winW, height: winH } = useWindowDimensions();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [box, setBox] = useState<Box | null>(null);
  const [ready, setReady] = useState(false);
  const fade = useRef(new Animated.Value(0)).current;
  const steps = STEPS(`${rankForXp(xp).title} ${name.split(' ')[0] || 'aspirant'}`, forceById(force).abbr);
  const s = step !== null ? steps[step] : null;
  const current = useRef(s);
  current.current = s;

  // Leaving the home screen (a tap that slipped through, a deep link) ends the tour.
  useEffect(() => {
    if (step !== null && path !== '/') stop();
  }, [path, step, stop]);

  useEffect(() => {
    const s = current.current;
    if (step === null || !s) return;
    let cancelled = false;
    setReady(false);
    fade.setValue(0);
    (async () => {
      const origin = await measure(root.current);
      let target = s.target ? await measure(useTour.getState().targets[s.target]) : null;
      const sc = useTour.getState().scroller;
      if (s.scroll && target && origin && sc?.ref.current) {
        const top = target.y - origin.y;
        const visTop = 90;
        const visBottom = origin.h - 300;
        if (top < visTop || top + target.h > visBottom) {
          sc.ref.current.scrollTo({ y: Math.max(0, sc.y + top - 110), animated: true });
          await wait(420);
          target = await measure(useTour.getState().targets[s.target!]);
        }
      }
      if (cancelled) return;
      setBox(target && origin ? { x: target.x - origin.x, y: target.y - origin.y, w: target.w, h: target.h } : null);
      setReady(true);
      Animated.timing(fade, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start();
    })();
    return () => {
      cancelled = true;
    };
  }, [step, fade, winW, winH]);

  if (step === null || !s) return null;

  const finish = () => {
    haptic.success();
    stop();
    setTourDone(true);
    useTour.getState().scroller?.ref.current?.scrollTo({ y: 0, animated: true });
  };
  const next = () => {
    haptic.tap();
    if (step + 1 >= steps.length) finish();
    else go(step + 1);
  };
  const back = () => step > 0 && go(step - 1);

  const pad = 8;
  const hole = box ? { x: box.x - pad, y: box.y - pad, w: box.w + pad * 2, h: box.h + pad * 2 } : null;
  const r = 18;
  const { w: W, h: H } = size;
  const d = hole
    ? `M0 0H${W}V${H}H0Z M${hole.x + r} ${hole.y}H${hole.x + hole.w - r}A${r} ${r} 0 0 1 ${hole.x + hole.w} ${hole.y + r}V${hole.y + hole.h - r}A${r} ${r} 0 0 1 ${hole.x + hole.w - r} ${hole.y + hole.h}H${hole.x + r}A${r} ${r} 0 0 1 ${hole.x} ${hole.y + hole.h - r}V${hole.y + r}A${r} ${r} 0 0 1 ${hole.x + r} ${hole.y}Z`
    : `M0 0H${W}V${H}H0Z`;
  // The card sits below the spotlight when there is room, otherwise above it.
  const below = hole ? hole.y + hole.h + 230 < H : true;
  const cardPos = !hole
    ? { top: H * 0.3 }
    : below
      ? { top: hole.y + hole.h + 14 }
      : { bottom: H - hole.y + 14 };

  return (
    <View
      ref={root}
      collapsable={false}
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 50 }}
    >
      {W > 0 && (
        <Svg width={W} height={H} style={{ position: 'absolute', top: 0, left: 0 }}>
          <Path d={d} fill="rgba(12,16,8,0.74)" fillRule="evenodd" />
          {hole && ready && (
            <Path
              d={`M${hole.x + r} ${hole.y}H${hole.x + hole.w - r}A${r} ${r} 0 0 1 ${hole.x + hole.w} ${hole.y + r}V${hole.y + hole.h - r}A${r} ${r} 0 0 1 ${hole.x + hole.w - r} ${hole.y + hole.h}H${hole.x + r}A${r} ${r} 0 0 1 ${hole.x} ${hole.y + hole.h - r}V${hole.y + r}A${r} ${r} 0 0 1 ${hole.x + r} ${hole.y}Z`}
              fill="none"
              stroke={C.brassBright}
              strokeWidth={2.5}
            />
          )}
        </Svg>
      )}

      {ready && (
        <Animated.View
          style={[
            { position: 'absolute', left: 16, right: 16, backgroundColor: C.surface, borderRadius: R.xl, padding: 18, opacity: fade, transform: [{ translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [below ? 10 : -10, 0] }) }] },
            cardPos,
            shadow(3),
          ]}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <T v="label" style={{ color: C.brass }}>{step === 0 ? 'App tour' : `${step} of ${steps.length - 1}`}</T>
            <Tap onPress={finish} hitSlop={10}>
              <Text style={{ fontFamily: F.body, fontSize: 14, fontWeight: '700', color: C.muted }}>Skip tour</Text>
            </Tap>
          </View>
          <T v="h2" style={{ marginTop: 6 }}>{s.title}</T>
          <T v="body" style={{ marginTop: 6 }}>{s.body}</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 }}>
            <View style={{ flex: 1, flexDirection: 'row', gap: 4 }}>
              {steps.slice(1).map((_, i) => (
                <View key={i} style={{ width: i + 1 === step ? 16 : 6, height: 6, borderRadius: 3, backgroundColor: i + 1 <= step ? C.brass : C.line }} />
              ))}
            </View>
            {step > 0 && <Button label="Back" kind="ghost" size="sm" onPress={back} />}
            <Button label={step === 0 ? 'Start tour' : step + 1 >= steps.length ? 'Report for duty' : 'Next'} kind={step + 1 >= steps.length ? 'brass' : 'primary'} size="sm" onPress={next} />
          </View>
        </Animated.View>
      )}
    </View>
  );
}
