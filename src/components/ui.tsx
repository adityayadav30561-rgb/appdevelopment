import React, { useEffect, useRef } from 'react';
import {
  Animated, Easing, Platform, Pressable, PressableProps, ScrollView, ScrollViewProps, StyleProp, StyleSheet, Text, TextProps, View, ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { C, F, R, shadow, type } from '@/theme';
import { haptic } from '@/lib/haptics';
import { Icon, IconName } from './Icon';

export const T = ({ v = 'body', style, ...p }: TextProps & { v?: keyof typeof type }) => <Text {...p} style={[type[v], style]} />;

const webPress = Platform.OS === 'web'
  ? ({ cursor: 'pointer', userSelect: 'none', transitionProperty: 'transform, opacity', transitionDuration: '140ms', transitionTimingFunction: 'cubic-bezier(.2,.8,.2,1)' } as ViewStyle)
  : null;

/** Press feedback used everywhere: a quick press-in scale and a light haptic. */
export function Tap({ children, style, scale = 0.97, onPress, haptics = 'tap', disabled, ...p }: PressableProps & { style?: StyleProp<ViewStyle>; scale?: number; haptics?: 'tap' | 'press' | 'none' }) {
  return (
    <Pressable
      {...p}
      disabled={disabled}
      onPress={(e) => {
        if (haptics !== 'none') haptic[haptics]();
        onPress?.(e);
      }}
      style={({ pressed }) => [style, webPress, disabled && Platform.OS === 'web' ? ({ cursor: 'default' } as unknown as ViewStyle) : null, pressed && !disabled ? { transform: [{ scale }] } : null]}
    >
      {children as React.ReactNode}
    </Pressable>
  );
}

type BtnKind = 'primary' | 'brass' | 'ghost' | 'danger' | 'light' | 'dark';
const BTN: Record<BtnKind, { bg: string; fg: string; border?: string }> = {
  primary: { bg: C.olive, fg: C.white },
  brass: { bg: C.brassBright, fg: C.oliveNight },
  ghost: { bg: 'transparent', fg: C.ink, border: C.lineStrong },
  danger: { bg: C.red, fg: C.white },
  light: { bg: C.surface, fg: C.ink, border: C.line },
  dark: { bg: 'rgba(255,255,255,0.1)', fg: C.white, border: 'rgba(255,255,255,0.18)' },
};

export function Button({ label, kind = 'primary', icon, onPress, disabled, style, size = 'lg' }: {
  label: string; kind?: BtnKind; icon?: IconName; onPress?: () => void; disabled?: boolean; style?: StyleProp<ViewStyle>; size?: 'lg' | 'md' | 'sm';
}) {
  const k = BTN[kind];
  const h = size === 'lg' ? 54 : size === 'md' ? 44 : 34;
  return (
    <Tap haptics="press" onPress={onPress} disabled={disabled} style={[
      { height: h, borderRadius: size === 'sm' ? 10 : R.md, backgroundColor: k.bg, borderWidth: k.border ? 1.5 : 0, borderColor: k.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: size === 'sm' ? 12 : 18, opacity: disabled ? 0.45 : 1 },
      kind === 'primary' || kind === 'brass' || kind === 'danger' ? shadow(1) : null,
      style,
    ]}>
      {icon && <Icon name={icon} size={size === 'sm' ? 16 : 20} color={k.fg} />}
      <Text style={{ fontFamily: F.display, fontSize: size === 'lg' ? 20 : size === 'md' ? 17 : 15, letterSpacing: 0.6, color: k.fg, textTransform: 'uppercase' }}>{label}</Text>
    </Tap>
  );
}

export function Card({ children, style, onPress, tone = 'surface' }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; tone?: 'surface' | 'olive' | 'brass' | 'alt' }) {
  const bg = tone === 'olive' ? C.olive : tone === 'brass' ? C.brassSoft : tone === 'alt' ? C.surfaceAlt : C.surface;
  const s = [{ backgroundColor: bg, borderRadius: R.lg, padding: 16 }, tone === 'surface' ? shadow(1) : null, style];
  if (onPress) return <Tap onPress={onPress} scale={0.98} style={s}>{children}</Tap>;
  return <View style={s}>{children}</View>;
}

export function Progress({ pct, color = C.brass, track = C.surfaceAlt, height = 10, style }: { pct: number; color?: string; track?: string; height?: number; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: Math.max(0, Math.min(1, pct)), duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [pct, v]);
  return (
    <View style={[{ height, borderRadius: height, backgroundColor: track, overflow: 'hidden' }, style]}>
      <Animated.View style={{ height: '100%', borderRadius: height, backgroundColor: color, width: v.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
    </View>
  );
}

export function Chip({ label, color = C.inkSoft, bg = C.surfaceAlt, icon, style }: { label: string; color?: string; bg?: string; icon?: IconName; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, height: 24, borderRadius: 12, backgroundColor: bg, alignSelf: 'flex-start' }, style]}>
      {icon && <Icon name={icon} size={13} color={color} strokeWidth={2.4} />}
      <Text style={{ fontFamily: F.body, fontSize: 12, fontWeight: '700', color }}>{label}</Text>
    </View>
  );
}

export function Avatar({ name, size = 40, ring = C.brass, bg = C.olive }: { name: string; size?: number; ring?: string; bg?: string }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0]?.toUpperCase()).join('') || 'V';
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, borderWidth: 2, borderColor: ring, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: F.display, fontSize: size * 0.42, color: C.white }}>{initials}</Text>
    </View>
  );
}

/** Large-title screen, the way iOS and Android settings-style pages read. */
export function Screen({ title, kicker, children, right, back, scroll = true, bg = C.bg, contentStyle, scrollRef, ...sv }: ScrollViewProps & {
  title?: string; kicker?: string; right?: React.ReactNode; back?: boolean; scroll?: boolean; bg?: string; contentStyle?: StyleProp<ViewStyle>; scrollRef?: React.Ref<ScrollView>;
}) {
  const insets = useSafeAreaInsets();
  const header = (title || back) && (
    <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 6 }}>
      {back && (
        <Tap onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={{ width: 40, height: 40, marginLeft: -8, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 4 }}>
          <Icon name="back" size={24} color={C.ink} strokeWidth={2.4} />
        </Tap>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          {kicker && <T v="label" style={{ color: C.brass, marginBottom: 2 }}>{kicker}</T>}
          {title && <T v="h1">{title}</T>}
        </View>
        {right}
      </View>
    </View>
  );
  if (!scroll)
    return (
      <View style={{ flex: 1, backgroundColor: bg, paddingTop: insets.top }}>
        {header}
        <View style={[{ flex: 1 }, contentStyle]}>{children}</View>
      </View>
    );
  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      <ScrollView {...sv} ref={scrollRef} contentContainerStyle={[{ paddingTop: insets.top, paddingBottom: insets.bottom + 110 }, contentStyle]} showsVerticalScrollIndicator={false}>
        {header}
        {children}
      </ScrollView>
    </View>
  );
}

export const Section = ({ title, action, onAction, children, style }: { title: string; action?: string; onAction?: () => void; children: React.ReactNode; style?: StyleProp<ViewStyle> }) => (
  <View style={[{ marginTop: 22 }, style]}>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 10 }}>
      <T v="h3">{title}</T>
      {action && (
        <Tap onPress={onAction}>
          <Text style={{ fontFamily: F.body, fontSize: 14, fontWeight: '700', color: C.oliveMid }}>{action}</Text>
        </Tap>
      )}
    </View>
    {children}
  </View>
);

export const Divider = () => <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: C.line }} />;

/** Counts up to a number: XP gains feel earned. */
export function CountUp({ to, from = 0, duration = 1100, style, prefix = '', format = (n: number) => n.toLocaleString('en-IN') }: { to: number; from?: number; duration?: number; style?: any; prefix?: string; format?: (n: number) => string }) {
  const [n, setN] = React.useState(from);
  useEffect(() => {
    let raf = 0;
    const t0 = Date.now();
    const step = () => {
      const k = Math.min(1, (Date.now() - t0) / duration);
      const e = 1 - Math.pow(1 - k, 3);
      setN(Math.round(from + (to - from) * e));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, from, duration]);
  return <Text style={style}>{prefix}{format(n)}</Text>;
}

/** Fade-and-rise entrance, staggered by `delay`. */
export function Rise({ children, delay = 0, style, distance = 14 }: { children: React.ReactNode; delay?: number; style?: StyleProp<ViewStyle>; distance?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 420, delay, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start();
  }, [v, delay]);
  return <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) }] }]}>{children}</Animated.View>;
}
