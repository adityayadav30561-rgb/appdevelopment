import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Share, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Svg, { Circle, Defs, Line, Path, RadialGradient, Stop } from 'react-native-svg';
import { C, F, R } from '@/theme';
import { useGame, winRate } from '@/store/game';
import { rankById, rankForXp, RankId } from '@/data/ranks';
import { TOPICS } from '@/data/questions';
import { connectLink } from '@/duel/mqttLink';
import { liveFeed, MatchInfo, newId, PlayerCard, seek, Seeker, Link } from '@/duel/protocol';
import { botMatch, Mode, useDuel } from '@/duel/session';
import { haptic } from '@/lib/haptics';
import { Insignia } from '@/components/Insignia';
import { Icon } from '@/components/Icon';
import { Button, Chip, Rise, T, Tap } from '@/components/ui';
import { Topo } from '@/components/game';

const native = Platform.OS !== 'web';

function Radar() {
  const spin = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.timing(spin, { toValue: 1, duration: 2400, easing: Easing.linear, useNativeDriver: native })).start();
    Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 2000, easing: Easing.out(Easing.quad), useNativeDriver: native })).start();
  }, [spin, pulse]);
  const S = 240;
  return (
    <View style={{ width: S, height: S, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={{ position: 'absolute', width: S, height: S, borderRadius: S / 2, borderWidth: 2, borderColor: C.brassBright, opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1.05] }) }] }} />
      <Svg width={S} height={S} viewBox="0 0 240 240" style={{ position: 'absolute' }}>
        <Defs>
          <RadialGradient id="rg" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor="#3B4A2A" stopOpacity="0.9" />
            <Stop offset="1" stopColor="#181E12" stopOpacity="0.9" />
          </RadialGradient>
        </Defs>
        <Circle cx={120} cy={120} r={118} fill="url(#rg)" stroke="rgba(224,184,78,0.35)" strokeWidth={1.5} />
        {[88, 58, 28].map((r) => <Circle key={r} cx={120} cy={120} r={r} fill="none" stroke="rgba(224,184,78,0.2)" strokeWidth={1} />)}
        <Line x1={2} y1={120} x2={238} y2={120} stroke="rgba(224,184,78,0.15)" />
        <Line x1={120} y1={2} x2={120} y2={238} stroke="rgba(224,184,78,0.15)" />
      </Svg>
      <Animated.View style={{ position: 'absolute', width: S, height: S, transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
        <Svg width={S} height={S} viewBox="0 0 240 240">
          <Defs>
            <RadialGradient id="sw" cx="0.5" cy="0.5" r="0.5">
              <Stop offset="0" stopColor="#E0B84E" stopOpacity="0.5" />
              <Stop offset="1" stopColor="#E0B84E" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Path d="M120 120 L120 2 A118 118 0 0 1 222 61 Z" fill="url(#sw)" />
          <Line x1={120} y1={120} x2={120} y2={2} stroke="#E0B84E" strokeWidth={2} />
        </Svg>
      </Animated.View>
      <Blip x={-62} y={-40} label="AK" delay={300} />
      <Blip x={54} y={-62} label="PS" delay={900} />
      <Blip x={40} y={58} label="MJ" delay={1500} />
      <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: C.brassBright, borderWidth: 3, borderColor: C.oliveNight }} />
    </View>
  );
}

function Blip({ x, y, label, delay }: { x: number; y: number; label: string; delay: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(v, { toValue: 1, duration: 300, useNativeDriver: native }),
      Animated.delay(900),
      Animated.timing(v, { toValue: 0, duration: 700, useNativeDriver: native }),
      Animated.delay(1000),
    ])).start();
  }, [v, delay]);
  return (
    <Animated.View style={{ position: 'absolute', transform: [{ translateX: x }, { translateY: y }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }], opacity: v, width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(179,54,43,0.85)', borderWidth: 2, borderColor: '#F6E0DC', alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: F.display, fontSize: 12, color: C.white }}>{label}</Text>
    </Animated.View>
  );
}

function Fighter({ p, side }: { p: PlayerCard; side: 'me' | 'opp' }) {
  const r = rankById(p.rank as RankId);
  return (
    <Rise delay={side === 'me' ? 0 : 160} distance={0} style={{ flex: 1, alignItems: 'center', gap: 8 }}>
      <T v="label" style={{ color: side === 'me' ? C.brassBright : '#F2A79D' }}>{side === 'me' ? 'You' : 'Opponent'}</T>
      <Insignia rank={r.id} size={70} />
      <Text style={{ fontFamily: F.display, fontSize: 22, color: C.white, textTransform: 'uppercase', textAlign: 'center' }} numberOfLines={2}>{r.abbr} {p.name.split(' ')[0]}</Text>
      <Text style={{ fontFamily: F.body, fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{p.winRate}% win rate</Text>
    </Rise>
  );
}

export default function Matchmaking() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ mode?: Mode; code?: string }>();
  const mode: Mode = params.mode === 'room' || params.mode === 'bot' ? params.mode : 'quick';
  const code = params.code;
  const g = useGame();
  const begin = useDuel((s) => s.begin);
  const [phase, setPhase] = useState<'connecting' | 'searching' | 'found' | 'offline'>(mode === 'bot' ? 'searching' : 'connecting');
  const [found, setFound] = useState<MatchInfo | null>(null);
  const [secs, setSecs] = useState(0);
  const [count, setCount] = useState(3);
  const [botting, setBotting] = useState(mode === 'bot');
  const live = useRef<{ link?: Link; seeker?: Seeker; handed?: boolean; botTimer?: ReturnType<typeof setTimeout> }>({});

  const me: PlayerCard = useRef({ id: newId(), name: g.name || 'You', rank: rankForXp(g.xp).id, xp: g.xp, winRate: winRate(g.duels) }).current;

  const startBot = (delay: number) => {
    live.current.seeker?.cancel();
    live.current.link?.end();
    live.current.link = undefined;
    setBotting(true);
    setPhase('searching');
    live.current.botTimer = setTimeout(() => {
      const { info, feed } = botMatch(me);
      begin(info, feed, null, 'bot');
      haptic.heavy();
      setFound(info);
      setPhase('found');
    }, delay);
  };

  useEffect(() => {
    let cancelled = false;
    if (mode === 'bot') startBot(1800 + Math.random() * 1200);
    else {
      connectLink()
        .then((link) => {
          if (cancelled) return link.end();
          live.current.link = link;
          setPhase('searching');
          live.current.seeker = seek(link, me, {
            room: mode === 'room' ? code : undefined,
            onMatched: (m) => {
              const feed = liveFeed(link, m);
              begin(m, feed, link, mode, code);
              live.current.handed = true;
              haptic.heavy();
              setFound(m);
              setPhase('found');
            },
          });
        })
        .catch(() => !cancelled && setPhase('offline'));
    }
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => {
      cancelled = true;
      clearInterval(t);
      clearTimeout(live.current.botTimer);
      live.current.seeker?.cancel();
      if (!live.current.handed) live.current.link?.end();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!found) return;
    const tick = () => {
      const left = Math.ceil((found.startAt - Date.now()) / 1000);
      setCount(Math.max(0, left));
      if (left <= 0) {
        clearInterval(t);
        router.replace('/duel/match');
      } else haptic.tap();
    };
    const t = setInterval(tick, 250);
    tick();
    return () => clearInterval(t);
  }, [found]);

  const cancel = () => {
    useDuel.getState().teardown();
    router.back();
  };

  const share = async () => {
    const message = `Duel me on Vardi! Open the app, go to Duel HQ and join room ${code}.`;
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && !(navigator as any).share) {
        await (navigator as any).clipboard?.writeText(message);
        return;
      }
      await Share.share({ message });
    } catch {}
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.oliveNight, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 }}>
      <StatusBar style="light" />
      <Topo opacity={0.05} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18 }}>
        <Chip label={mode === 'room' ? `Private room · ${code}` : mode === 'bot' ? 'Training duel' : 'Quick duel · 10 Q · 60 s'} bg="rgba(255,255,255,0.1)" color={C.white} icon={mode === 'room' ? 'users' : 'duel'} />
        {phase !== 'found' && (
          <Tap onPress={cancel} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="close" size={20} color={C.white} />
          </Tap>
        )}
      </View>

      {phase !== 'found' ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 }}>
          {mode === 'room' && !botting && (
            <Rise style={{ alignItems: 'center', marginBottom: 26 }}>
              <T v="label" style={{ color: C.brassBright }}>Room code</T>
              <Text style={{ fontFamily: F.display, fontSize: 64, letterSpacing: 14, color: C.white, marginLeft: 14 }}>{code}</Text>
              <Button label="Share code" kind="dark" size="sm" icon="share" onPress={share} />
            </Rise>
          )}
          {phase === 'offline' ? (
            <Rise style={{ alignItems: 'center', gap: 12 }}>
              <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: 'rgba(179,54,43,0.2)', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="signal" size={38} color="#F2A79D" />
              </View>
              <Text style={{ fontFamily: F.display, fontSize: 28, color: C.white, textTransform: 'uppercase' }}>Live server unreachable</Text>
              <Text style={{ fontFamily: F.body, fontSize: 15, color: 'rgba(255,255,255,0.65)', textAlign: 'center' }}>This network blocks the duel server. You can still spar with a training opponent.</Text>
            </Rise>
          ) : (
            <>
              <Radar />
              <Text style={{ fontFamily: F.display, fontSize: 30, color: C.white, textTransform: 'uppercase', marginTop: 28 }}>
                {phase === 'connecting' ? 'Connecting…' : botting ? 'Calling up a sparring partner' : mode === 'room' ? 'Waiting for your friend' : 'Scanning for rivals'}
              </Text>
              <Text style={{ fontFamily: F.body, fontSize: 14, color: 'rgba(255,255,255,0.6)', marginTop: 4 }}>
                {botting ? 'A training opponent near your rank' : mode === 'room' ? 'They join from Duel HQ with this code' : mode === 'bot' ? 'Assigning a sparring partner near your rank' : 'Matching aspirants online right now'}
              </Text>
              <Text style={{ fontFamily: F.display, fontSize: 22, color: C.brassBright, marginTop: 10, fontVariant: ['tabular-nums'] }}>
                0:{String(secs).padStart(2, '0')}
              </Text>
            </>
          )}
        </View>
      ) : (
        found && (
          <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 18 }}>
            <Rise style={{ alignItems: 'center', marginBottom: 26 }}>
              <T v="label" style={{ color: C.brassBright }}>{found.online ? 'Opponent found' : 'Sparring partner assigned'}</T>
            </Rise>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Fighter p={found.me} side="me" />
              <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: C.red, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: C.oliveNight, marginTop: -40 }}>
                <Text style={{ fontFamily: F.display, fontSize: 22, color: C.white }}>VS</Text>
              </View>
              <Fighter p={found.opp} side="opp" />
            </View>
            <View style={{ alignItems: 'center', marginTop: 36 }}>
              <T v="label" style={{ color: 'rgba(255,255,255,0.6)' }}>Duel starts in</T>
              <Text style={{ fontFamily: F.display, fontSize: 84, lineHeight: 90, color: C.brassBright }}>{count}</Text>
            </View>
          </View>
        )
      )}

      {phase !== 'found' && (
        <View style={{ paddingHorizontal: 20, gap: 12 }}>
          {mode !== 'room' && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
              {TOPICS.map((t) => <Chip key={t.id} label={t.name} bg="rgba(255,255,255,0.08)" color="rgba(255,255,255,0.8)" />)}
            </View>
          )}
          {!botting && (phase === 'offline' || secs >= (mode === 'room' ? 20 : 8)) && (
            <Rise>
              <Button label="Spar with training opponent" kind="brass" icon="target" onPress={() => startBot(900)} />
            </Rise>
          )}
          <Button label="Cancel" kind="dark" size="md" onPress={cancel} />
        </View>
      )}
    </View>
  );
}
