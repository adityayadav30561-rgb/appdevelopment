import React, { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F, R, shadow } from '@/theme';
import { courseById, inr } from '@/data/content';
import { useGame } from '@/store/game';
import { haptic } from '@/lib/haptics';
import { Icon } from '@/components/Icon';
import { Button, Rise, T, Tap } from '@/components/ui';
import { CourseCover } from '@/components/game';

const METHODS = [
  { id: 'upi', label: 'UPI', sub: 'Any UPI app' },
  { id: 'card', label: 'Card', sub: 'Debit or credit' },
  { id: 'nb', label: 'Net banking', sub: 'All major banks' },
];

/**
 * Demo checkout: no payment is taken. In the real app this hands off to the payment
 * gateway (e.g. Razorpay or Google Play Billing) and unlocks on its confirmation.
 */
export default function Checkout() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = courseById(id ?? '');
  const purchase = useGame((s) => s.purchase);
  const [method, setMethod] = useState('upi');
  const [state, setState] = useState<'idle' | 'paying' | 'done'>('idle');
  if (!c) return null;

  const pay = () => {
    setState('paying');
    setTimeout(() => {
      purchase(c.id);
      haptic.success();
      setState('done');
    }, 1300);
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + 10, paddingBottom: insets.bottom + 16, paddingHorizontal: 20 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <T v="h2">{state === 'done' ? 'Unlocked' : 'Checkout'}</T>
        <Tap onPress={() => router.back()} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: C.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="close" size={20} color={C.ink} />
        </Tap>
      </View>

      {state === 'done' ? (
        <Rise style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="check" size={52} color={C.white} strokeWidth={3} />
          </View>
          <T v="h1" style={{ textAlign: 'center' }}>{c.title}</T>
          <T v="body" style={{ textAlign: 'center' }}>Every lesson, drill and mock is now open. Lifetime access.</T>
          <Button label="Start learning" icon="play" style={{ alignSelf: 'stretch', marginTop: 16 }} onPress={() => router.replace({ pathname: '/lesson/[id]', params: { id: c.lessons[0].id, course: c.id } })} />
        </Rise>
      ) : (
        <>
          <View style={{ marginTop: 18, backgroundColor: C.surface, borderRadius: R.lg, padding: 14, flexDirection: 'row', gap: 14, alignItems: 'center', ...shadow(1) }}>
            <CourseCover c={c} size={56} />
            <View style={{ flex: 1 }}>
              <T v="label" style={{ fontSize: 10 }}>{c.exam}</T>
              <T v="title">{c.title}</T>
              <T v="small" style={{ fontSize: 12 }}>{c.lessons.length} lessons · lifetime access</T>
            </View>
          </View>

          <T v="label" style={{ marginTop: 22, marginBottom: 8 }}>Pay with</T>
          <View style={{ gap: 8 }}>
            {METHODS.map((m) => (
              <Tap key={m.id} onPress={() => setMethod(m.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: R.md, backgroundColor: C.surface, borderWidth: 2, borderColor: method === m.id ? C.olive : C.line }}>
                <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: method === m.id ? C.olive : C.lineStrong, alignItems: 'center', justifyContent: 'center' }}>
                  {method === m.id && <View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: C.olive }} />}
                </View>
                <View style={{ flex: 1 }}>
                  <T v="title" style={{ fontSize: 15 }}>{m.label}</T>
                  <T v="small" style={{ fontSize: 12 }}>{m.sub}</T>
                </View>
              </Tap>
            ))}
          </View>

          <View style={{ marginTop: 20, gap: 8 }}>
            {c.mrp && (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <T v="body">Course price</T>
                <T v="body" style={{ textDecorationLine: 'line-through' }}>{inr(c.mrp)}</T>
              </View>
            )}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <T v="title">Total</T>
              <Text style={{ fontFamily: F.display, fontSize: 24, color: C.ink }}>{inr(c.price)}</Text>
            </View>
          </View>

          <View style={{ flex: 1 }} />
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', padding: 12, borderRadius: R.md, backgroundColor: C.brassSoft, marginBottom: 12 }}>
            <Icon name="shield" size={18} color="#7A5408" />
            <Text style={{ flex: 1, fontFamily: F.body, fontSize: 13, color: '#7A5408' }}>Demo mode: no money is charged. The live app connects a payment gateway here.</Text>
          </View>
          {state === 'paying' ? (
            <View style={{ height: 54, borderRadius: R.md, backgroundColor: C.olive, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10 }}>
              <ActivityIndicator color={C.white} />
              <Text style={{ fontFamily: F.display, fontSize: 20, color: C.white, textTransform: 'uppercase' }}>Processing</Text>
            </View>
          ) : (
            <Button label={`Pay ${inr(c.price)} (demo)`} icon="lock" onPress={pay} />
          )}
        </>
      )}
    </View>
  );
}
