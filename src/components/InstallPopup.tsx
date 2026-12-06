import React, { useEffect, useState } from 'react';
import { Image, Platform, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePathname } from 'expo-router';
import { C, F, R } from '@/theme';
import { promptInstall, useInstall } from '@/platform/install';
import { useTour } from './Tour';
import { Sheet } from './Sheet';
import { Button, T } from './ui';
import { Icon } from './Icon';

const KEY = 'vardi-install-dismissed-at';
const SNOOZE_MS = 2 * 24 * 60 * 60 * 1000; // "Not now" hides it for two days

/** "Install Vardi" popup on the web link: one tap opens Chrome's install dialog. */
export function InstallPopup() {
  const { canInstall, ios, installed } = useInstall();
  const touring = useTour((s) => s.step !== null);
  const path = usePathname();
  const [snoozed, setSnoozed] = useState<boolean | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => setSnoozed(!!v && Date.now() - Number(v) < SNOOZE_MS));
  }, []);

  const busy = touring || path.startsWith('/duel/match') || path.startsWith('/promotion') || path.startsWith('/exam');
  const offer = Platform.OS === 'web' && !installed && (canInstall || ios) && snoozed === false;

  // A moment after the app settles, so it doesn't cover the first screen as it loads.
  useEffect(() => {
    if (!offer || busy) return setOpen(false);
    const t = setTimeout(() => setOpen(true), 2500);
    return () => clearTimeout(t);
  }, [offer, busy]);

  const later = () => {
    setOpen(false);
    setSnoozed(true);
    AsyncStorage.setItem(KEY, String(Date.now()));
  };
  const install = async () => {
    setOpen(false);
    const r = await promptInstall();
    if (r === 'dismissed') later();
  };

  return (
    <Sheet open={open} onClose={later}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Image source={{ uri: '/icons/icon-192.png' }} style={{ width: 64, height: 64, borderRadius: 16 }} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.display, fontSize: 26, color: C.ink, textTransform: 'uppercase' }}>Install Vardi</Text>
          <T v="small">Opens full screen from your app drawer, like any app.</T>
        </View>
      </View>
      {ios ? (
        <View style={{ marginTop: 16, gap: 10, padding: 14, borderRadius: R.md, backgroundColor: C.surfaceAlt }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Icon name="share" size={20} color={C.navy} />
            <T v="body" style={{ flex: 1 }}>Tap Share in Safari's toolbar</T>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Icon name="plus" size={20} color={C.navy} />
            <T v="body" style={{ flex: 1 }}>Choose “Add to Home Screen”</T>
          </View>
        </View>
      ) : (
        <View style={{ marginTop: 16, gap: 8 }}>
          {['Opens straight into your base, no browser bar', 'Your own icon in the app drawer', 'Opens even on a weak signal'].map((t) => (
            <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Icon name="check" size={18} color={C.green} strokeWidth={2.6} />
              <T v="body">{t}</T>
            </View>
          ))}
        </View>
      )}
      <View style={{ gap: 10, marginTop: 20 }}>
        {!ios && <Button label="Install" kind="brass" icon="download" onPress={install} />}
        <Button label={ios ? 'Got it' : 'Not now'} kind="ghost" onPress={later} />
      </View>
    </Sheet>
  );
}
