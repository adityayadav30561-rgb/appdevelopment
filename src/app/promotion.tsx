import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Share, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Svg, { Defs, G, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { C, F, R } from '@/theme';
import { useGame } from '@/store/game';
import { fmt, nextRank, RANKS, rankById, rankForXp } from '@/data/ranks';
import { haptic } from '@/lib/haptics';
import { Insignia } from '@/components/Insignia';
import { Icon } from '@/components/Icon';
import { Button, Rise, T } from '@/components/ui';

const native = Platform.OS !== 'web';

function Sunburst() {
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.timing(spin, { toValue: 1, duration: 40000, easing: Easing.linear, useNativeDriver: native })).start();
  }, [spin]);
  return (
    <Animated.View style={{ position: 'absolute', width: 700, height: 700, alignSelf: 'center', top: -120, transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
      <Svg width={700} height={700} viewBox="-350 -350 700 700">
        <Defs>
          <RadialGradient id="fade" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor="#E0B84E" stopOpacity="0.32" />
            <Stop offset="1" stopColor="#E0B84E" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <G>
          {Array.from({ length: 24 }).map((_, i) => (
            <Path key={i} d="M0 0 L-28 -350 L28 -350 Z" fill="url(#fade)" transform={`rotate(${i * 15})`} />
          ))}
        </G>
        <Rect x={-350} y={-350} width={700} height={700} fill="none" />
      </Svg>
    </Animated.View>
  );
}

export default function Promotion() {
  const insets = useSafeAreaInsets();
  const pending = useGame((s) => s.pendingPromotion);
  const xp = useGame((s) => s.xp);
  const dismiss = useGame((s) => s.dismissPromotion);
  const rank = pending ? rankById(pending) : rankForXp(xp);
  const prev = RANKS[rank.n - 2];
  const next = nextRank(rank);
  const drop = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    haptic.success();
    Animated.timing(drop, { toValue: 1, duration: 900, delay: 250, easing: Easing.out(Easing.back(1.6)), useNativeDriver: native }).start(() => haptic.heavy());
  }, [drop]);

  const close = () => {
    dismiss();
    router.replace('/(tabs)');
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.oliveNight, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 18, overflow: 'hidden' }}>
      <StatusBar style="light" />
      <Sunburst />
      <View style={{ alignItems: 'center' }}>
        <View style={{ height: 22, paddingHorizontal: 10, backgroundColor: C.red, justifyContent: 'center', borderRadius: 4 }}>
          <Text style={{ fontFamily: F.display, fontSize: 13, letterSpacing: 2.5, color: C.white }}>ORDER OF PROMOTION</Text>
        </View>
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={{ opacity: drop, transform: [{ translateY: drop.interpolate({ inputRange: [0, 1], outputRange: [-160, 0] }) }, { scale: drop.interpolate({ inputRange: [0, 1], outputRange: [1.4, 1] }) }] }}>
          <Insignia rank={rank.id} size={128} />
        </Animated.View>
        <Rise delay={900} style={{ alignItems: 'center', marginTop: 18 }}>
          <T v="label" style={{ color: 'rgba(255,255,255,0.6)' }}>You have been promoted to</T>
          <Text style={{ fontFamily: F.display, fontSize: 46, lineHeight: 48, color: C.brassBright, textTransform: 'uppercase', textAlign: 'center', marginTop: 4 }}>{rank.name}</Text>
          {prev && (
            <Text style={{ fontFamily: F.body, fontSize: 14, color: 'rgba(255,255,255,0.6)', marginTop: 4 }}>{prev.name}  →  {rank.name}</Text>
          )}
        </Rise>
      </View>
      <Rise delay={1100} style={{ marginHorizontal: 18, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: R.lg, padding: 16, gap: 12 }}>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Icon name="check" size={18} color={C.brassBright} strokeWidth={2.6} />
          <Text style={{ flex: 1, fontFamily: F.body, fontSize: 15, color: C.white }}>{rank.perk}</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Icon name="check" size={18} color={C.brassBright} strokeWidth={2.6} />
          <Text style={{ flex: 1, fontFamily: F.body, fontSize: 15, color: C.white }}>Title “{rank.title}” on your profile</Text>
        </View>
        {next && (
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <Icon name="chevron" size={18} color="rgba(255,255,255,0.5)" strokeWidth={2.6} />
            <Text style={{ flex: 1, fontFamily: F.body, fontSize: 15, color: 'rgba(255,255,255,0.7)' }}>Next: {next.name} at {fmt(next.xp)} XP</Text>
          </View>
        )}
      </Rise>
      <Rise delay={1250} style={{ paddingHorizontal: 18, gap: 10, marginTop: 16 }}>
        <Button label="Share promotion" kind="brass" icon="share" onPress={() => Share.share({ message: `Promoted to ${rank.name} on Vardi! Jai Hind.` }).catch(() => {})} />
        <Button label="Back to base" kind="dark" size="md" onPress={close} />
      </Rise>
    </View>
  );
}
