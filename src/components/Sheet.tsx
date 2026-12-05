import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '@/theme';

const native = Platform.OS !== 'web';

/** Bottom sheet that lives inside the app frame (so it stays phone-sized on desktop browsers too). */
export function Sheet({ open, onClose, children, dismissable = true }: { open: boolean; onClose?: () => void; children: React.ReactNode; dismissable?: boolean }) {
  const insets = useSafeAreaInsets();
  const v = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(open);

  useEffect(() => {
    if (open) setMounted(true);
    Animated.timing(v, { toValue: open ? 1 : 0, duration: open ? 340 : 220, easing: open ? Easing.out(Easing.back(0.8)) : Easing.in(Easing.cubic), useNativeDriver: native }).start(() => {
      if (!open) setMounted(false);
    });
  }, [open, v]);

  if (!mounted) return null;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(16,20,10,0.55)', opacity: v }]}>
        <Pressable style={{ flex: 1 }} onPress={dismissable ? onClose : undefined} />
      </Animated.View>
      <Animated.View
        style={{
          position: 'absolute', left: 0, right: 0, bottom: 0,
          backgroundColor: C.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28,
          paddingHorizontal: 20, paddingTop: 10, paddingBottom: insets.bottom + 20,
          transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [500, 0] }) }],
        }}
      >
        <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: C.line, marginBottom: 14 }} />
        {children}
      </Animated.View>
    </View>
  );
}
