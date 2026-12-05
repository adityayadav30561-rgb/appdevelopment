import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Platform, Switch, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { C, F, R } from '@/theme';
import { EXAMS } from '@/data/content';
import { useGame } from '@/store/game';
import { haptic } from '@/lib/haptics';
import { Insignia } from '@/components/Insignia';
import { Button, Rise, T, Tap } from '@/components/ui';
import { Topo } from '@/components/game';

const native = Platform.OS !== 'web';

function Floating({ children, delay, rotate }: { children: React.ReactNode; delay: number; rotate: number }) {
  const v = useRef(new Animated.Value(0)).current;
  const drop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(drop, { toValue: 1, duration: 700, delay, easing: Easing.out(Easing.back(1.4)), useNativeDriver: native }).start();
    Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 2200, delay, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
      Animated.timing(v, { toValue: 0, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
    ])).start();
  }, [v, drop, delay]);
  return (
    <Animated.View style={{ opacity: drop, transform: [{ translateY: Animated.add(v.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }), drop.interpolate({ inputRange: [0, 1], outputRange: [-40, 0] })) }, { rotate: `${rotate}deg` }] }}>
      {children}
    </Animated.View>
  );
}

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const enlist = useGame((s) => s.enlist);
  const [step, setStep] = useState<0 | 1>(0);
  const [name, setName] = useState('');
  const [exam, setExam] = useState(EXAMS[0]);
  const [demo, setDemo] = useState(true);

  const report = () => {
    haptic.success();
    enlist(name || 'Ravi Kumar', exam, demo);
    router.replace('/(tabs)');
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.oliveNight }}>
      <StatusBar style="light" />
      <LinearGradient colors={[C.olive, C.oliveNight]} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
      <Topo opacity={0.06} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 20 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 22 }}>
          <Text style={{ fontFamily: F.display, fontSize: 26, letterSpacing: 5, color: C.brassBright }}>VARDI</Text>
          {step === 0 && (
            <Tap onPress={() => setStep(1)}>
              <Text style={{ fontFamily: F.body, fontSize: 15, fontWeight: '600', color: 'rgba(255,255,255,0.7)' }}>Skip</Text>
            </Tap>
          )}
        </View>

        {step === 0 ? (
          <View style={{ flex: 1, justifyContent: 'flex-end', paddingHorizontal: 22 }}>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <Floating delay={100} rotate={-9}><Insignia rank="hc" size={74} /></Floating>
              <View style={{ marginTop: -50 }}>
                <Floating delay={250} rotate={0}><Insignia rank="insp" size={96} /></Floating>
              </View>
              <Floating delay={400} rotate={9}><Insignia rank="dg" size={74} /></Floating>
            </View>
            <Rise delay={500}>
              <T v="label" style={{ color: C.brassBright }}>For CAPF, SSC GD and CPO aspirants</T>
              <Text style={{ fontFamily: F.display, fontSize: 50, lineHeight: 48, color: C.white, textTransform: 'uppercase', marginTop: 8 }}>From Constable{'\n'}to DG</Text>
              <Text style={{ fontFamily: F.body, fontSize: 16, lineHeight: 23, color: 'rgba(255,255,255,0.75)', marginTop: 12 }}>
                Study free and paid courses, duel other aspirants in 60-second rounds and earn XP for every right answer. Rank up the CAPF way.
              </Text>
            </Rise>
            <Rise delay={650} style={{ gap: 10, marginTop: 26 }}>
              <Button label="Enlist now" kind="brass" onPress={() => setStep(1)} />
              <Button label="I already have an account" kind="dark" size="md" onPress={() => setStep(1)} />
            </Rise>
          </View>
        ) : (
          <Rise style={{ flex: 1, justifyContent: 'flex-end', paddingHorizontal: 22 }}>
            <Text style={{ fontFamily: F.display, fontSize: 40, lineHeight: 40, color: C.white, textTransform: 'uppercase' }}>Enlistment form</Text>
            <Text style={{ fontFamily: F.body, fontSize: 15, color: 'rgba(255,255,255,0.7)', marginTop: 6 }}>Two details and you report for duty.</Text>

            <T v="label" style={{ color: C.brassBright, marginTop: 24, marginBottom: 8 }}>Your name</T>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Ravi Kumar"
              placeholderTextColor="rgba(255,255,255,0.35)"
              autoCapitalize="words"
              returnKeyType="done"
              style={{ height: 54, borderRadius: R.md, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.16)', paddingHorizontal: 16, color: C.white, fontSize: 17, fontFamily: F.body, ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null) }}
            />

            <T v="label" style={{ color: C.brassBright, marginTop: 20, marginBottom: 8 }}>Target exam</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {EXAMS.map((e) => {
                const on = e === exam;
                return (
                  <Tap key={e} onPress={() => setExam(e)} style={{ paddingHorizontal: 14, height: 38, borderRadius: 19, justifyContent: 'center', backgroundColor: on ? C.brassBright : 'rgba(255,255,255,0.08)', borderWidth: 1.5, borderColor: on ? C.brassBright : 'rgba(255,255,255,0.16)' }}>
                    <Text style={{ fontFamily: F.body, fontSize: 14, fontWeight: '700', color: on ? C.oliveNight : C.white }}>{e}</Text>
                  </Tap>
                );
              })}
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 22, padding: 14, borderRadius: R.md, backgroundColor: 'rgba(255,255,255,0.06)' }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.body, fontSize: 15, fontWeight: '700', color: C.white }}>Load demo progress</Text>
                <Text style={{ fontFamily: F.body, fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 2 }}>Start as a Senior Constable, one duel from Head Constable, with a 6-day streak.</Text>
              </View>
              <Switch value={demo} onValueChange={setDemo} trackColor={{ true: C.brass, false: '#555' }} thumbColor={C.white} />
            </View>

            <Button label="Report for duty" kind="brass" icon="check" onPress={report} style={{ marginTop: 22 }} />
          </Rise>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}
