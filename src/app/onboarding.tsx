import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, KeyboardAvoidingView, Platform, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { C, F, R } from '@/theme';
import { FORCES, forceById, type ForceId } from '@/data/forces';
import { useGame } from '@/store/game';
import { haptic } from '@/lib/haptics';
import { Insignia } from '@/components/Insignia';
import { Button, Rise, T, Tap } from '@/components/ui';
import { Icon } from '@/components/Icon';
import { Topo } from '@/components/game';
import { Sheet } from '@/components/Sheet';
import { Avatar } from '@/components/ui';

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

/** The multicolour "G" for the sign-in button. */
function GoogleG({ size = 20 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <Path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <Path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <Path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </Svg>
  );
}

// Demo accounts for the sign-in sheet. Nothing is sent anywhere.
const DEMO_ACCOUNTS = [
  { name: 'Ravi Kumar', email: 'ravi.kumar@example.com' },
  { name: 'Ananya Rathore', email: 'ananya.r@example.com' },
];

type Step = 'hero' | 'signin' | 'form';

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const enlist = useGame((s) => s.enlist);
  const [step, setStep] = useState<Step>('hero');
  const [chooser, setChooser] = useState(false);
  const [signing, setSigning] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [force, setForce] = useState<ForceId | null>(null);
  const [demo, setDemo] = useState(true);
  const f = force ? forceById(force) : null;

  const pick = (acc: { name: string; email: string } | null) => {
    haptic.press();
    setSigning(acc?.email ?? 'manual');
    // A short pause so the demo sign-in feels like a real round trip.
    setTimeout(() => {
      setChooser(false);
      setSigning(null);
      setName(acc?.name ?? '');
      setEmail(acc?.email ?? '');
      setStep('form');
    }, acc ? 900 : 250);
  };

  const report = () => {
    if (!force) return;
    haptic.success();
    enlist({ name: name || 'Ravi Kumar', email, force, demo });
    router.replace('/(tabs)');
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.oliveNight }}>
      <StatusBar style="light" />
      <LinearGradient colors={[C.olive, C.oliveNight]} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
      <Topo opacity={0.06} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, paddingTop: insets.top + 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 22, height: 40 }}>
          {step === 'hero' ? (
            <Text style={{ fontFamily: F.display, fontSize: 26, letterSpacing: 5, color: C.brassBright }}>VARDI</Text>
          ) : (
            <Tap onPress={() => setStep(step === 'form' ? 'signin' : 'hero')} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="back" size={22} color={C.white} strokeWidth={2.4} />
            </Tap>
          )}
        </View>

        {step === 'hero' && (
          <View style={{ flex: 1, justifyContent: 'flex-end', paddingHorizontal: 22, paddingBottom: insets.bottom + 20 }}>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <Floating delay={100} rotate={-9}><Insignia rank="ac" size={74} force="crpf" /></Floating>
              <View style={{ marginTop: -50 }}>
                <Floating delay={250} rotate={0}><Insignia rank="comdt" size={96} force="bsf" /></Floating>
              </View>
              <Floating delay={400} rotate={9}><Insignia rank="dg" size={74} force="itbp" /></Floating>
            </View>
            <Rise delay={500}>
              <T v="label" style={{ color: C.brassBright }}>For CAPF Assistant Commandant aspirants</T>
              <Text style={{ fontFamily: F.display, fontSize: 50, lineHeight: 48, color: C.white, textTransform: 'uppercase', marginTop: 8 }}>From Constable{'\n'}to DG</Text>
              <Text style={{ fontFamily: F.body, fontSize: 16, lineHeight: 23, color: 'rgba(255,255,255,0.75)', marginTop: 12 }}>
                Study the CAPF AC batches, duel other aspirants in 60-second rounds and earn XP for every right answer. Rank up the CAPF way.
              </Text>
            </Rise>
            <Rise delay={650} style={{ gap: 10, marginTop: 26 }}>
              <Button label="Enlist now" kind="brass" onPress={() => setStep('signin')} />
              <Button label="I already have an account" kind="dark" size="md" onPress={() => setStep('signin')} />
            </Rise>
          </View>
        )}

        {step === 'signin' && (
          <Rise style={{ flex: 1, justifyContent: 'flex-end', paddingHorizontal: 22, paddingBottom: insets.bottom + 20 }}>
            <Text style={{ fontFamily: F.display, fontSize: 40, lineHeight: 40, color: C.white, textTransform: 'uppercase' }}>Sign in to enlist</Text>
            <Text style={{ fontFamily: F.body, fontSize: 15, lineHeight: 21, color: 'rgba(255,255,255,0.7)', marginTop: 6 }}>Your XP, streak, rank and purchased batches stay with your account.</Text>
            <Tap haptics="press" onPress={() => setChooser(true)} style={{ marginTop: 26, height: 54, borderRadius: R.md, backgroundColor: C.white, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
              <GoogleG />
              <Text style={{ fontFamily: F.body, fontSize: 16, fontWeight: '700', color: '#1F1F1F' }}>Continue with Google</Text>
            </Tap>
            <Button label="Continue with phone number" kind="dark" size="md" icon="signal" style={{ marginTop: 10 }} onPress={() => pick(null)} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 18, padding: 12, borderRadius: R.md, backgroundColor: 'rgba(224,184,78,0.12)' }}>
              <Icon name="shield" size={18} color={C.brassBright} />
              <Text style={{ flex: 1, fontFamily: F.body, fontSize: 13, lineHeight: 18, color: 'rgba(255,255,255,0.75)' }}>Demo sign-in: no Google account is used and nothing leaves this phone.</Text>
            </View>
          </Rise>
        )}

        {step === 'form' && (
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end', paddingHorizontal: 22, paddingBottom: insets.bottom + 20 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Rise>
              <Text style={{ fontFamily: F.display, fontSize: 40, lineHeight: 40, color: C.white, textTransform: 'uppercase' }}>Enlistment form</Text>
              {email ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
                  <GoogleG size={14} />
                  <Text style={{ fontFamily: F.body, fontSize: 14, color: 'rgba(255,255,255,0.7)' }}>Signed in as {email}</Text>
                </View>
              ) : (
                <Text style={{ fontFamily: F.body, fontSize: 15, color: 'rgba(255,255,255,0.7)', marginTop: 6 }}>Two details and you report for duty.</Text>
              )}

              <T v="label" style={{ color: C.brassBright, marginTop: 22, marginBottom: 8 }}>Your name</T>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Ravi Kumar"
                placeholderTextColor="rgba(255,255,255,0.35)"
                autoCapitalize="words"
                returnKeyType="done"
                style={{ height: 54, borderRadius: R.md, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.16)', paddingHorizontal: 16, color: C.white, fontSize: 17, fontFamily: F.body, ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null) }}
              />

              <T v="label" style={{ color: C.brassBright, marginTop: 20 }}>Target force</T>
              <Text style={{ fontFamily: F.body, fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 2, marginBottom: 10 }}>Your insignia carries this force's title. Change it later in your service book.</Text>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {FORCES.map((x) => {
                  const on = x.id === force;
                  return (
                    <Tap key={x.id} onPress={() => setForce(x.id)} scale={0.95} style={{ flex: 1, alignItems: 'center', paddingTop: 8, paddingBottom: 6, borderRadius: 14, backgroundColor: on ? 'rgba(224,184,78,0.18)' : 'rgba(255,255,255,0.06)', borderWidth: 1.5, borderColor: on ? C.brassBright : 'rgba(255,255,255,0.12)' }}>
                      <Insignia rank="ac" size={28} force={x.id} />
                      <Text style={{ fontFamily: F.display, fontSize: 14, color: on ? C.brassBright : C.white, marginTop: 4 }}>{x.abbr}</Text>
                    </Tap>
                  );
                })}
              </View>
              <View style={{ minHeight: 40, marginTop: 8 }}>
                {f ? (
                  <>
                    <Text style={{ fontFamily: F.body, fontSize: 14, fontWeight: '700', color: C.white }}>{f.name}</Text>
                    <Text style={{ fontFamily: F.body, fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>{f.role}</Text>
                  </>
                ) : (
                  <Text style={{ fontFamily: F.body, fontSize: 13, color: 'rgba(255,255,255,0.45)' }}>Pick the force you want to command in.</Text>
                )}
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10, padding: 14, borderRadius: R.md, backgroundColor: 'rgba(255,255,255,0.06)' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: F.body, fontSize: 15, fontWeight: '700', color: C.white }}>Load demo progress</Text>
                  <Text style={{ fontFamily: F.body, fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 2 }}>Start as a Senior Constable, one duel from Head Constable, with a 6-day streak.</Text>
                </View>
                <Switch value={demo} onValueChange={setDemo} trackColor={{ true: C.brass, false: '#555' }} thumbColor={C.white} />
              </View>

              <Button label={force ? 'Report for duty' : 'Choose your force'} kind="brass" icon="check" disabled={!force} onPress={report} style={{ marginTop: 20 }} />
            </Rise>
          </ScrollView>
        )}
      </KeyboardAvoidingView>

      <Sheet open={chooser} onClose={() => !signing && setChooser(false)}>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <GoogleG size={26} />
          <T v="h2" style={{ marginTop: 4 }}>Choose an account</T>
          <T v="small">to continue to Vardi · demo</T>
        </View>
        <View style={{ marginTop: 16, borderRadius: R.md, borderWidth: 1, borderColor: C.line, overflow: 'hidden' }}>
          {DEMO_ACCOUNTS.map((a, i) => (
            <Tap key={a.email} disabled={!!signing} onPress={() => pick(a)} scale={0.99} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}>
              <Avatar name={a.name} size={36} />
              <View style={{ flex: 1 }}>
                <T v="title" style={{ fontSize: 15 }}>{a.name}</T>
                <T v="small" style={{ fontSize: 13 }}>{a.email}</T>
              </View>
              {signing === a.email && <ActivityIndicator color={C.olive} />}
            </Tap>
          ))}
          <Tap disabled={!!signing} onPress={() => pick(null)} scale={0.99} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderTopWidth: 1, borderTopColor: C.line }}>
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: C.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="profile" size={18} color={C.muted} />
            </View>
            <T v="title" style={{ fontSize: 15, flex: 1 }}>Use another account</T>
          </Tap>
        </View>
        <T v="small" style={{ marginTop: 12, textAlign: 'center', fontSize: 12 }}>Demo only. A real build signs in with Google here.</T>
      </Sheet>
    </View>
  );
}
