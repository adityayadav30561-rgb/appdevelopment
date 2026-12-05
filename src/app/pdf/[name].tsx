import React, { useState } from 'react';
import { Image, Linking, Platform, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { C, F } from '@/theme';
import pdfPages from '@/data/pdfPages.json';
import { publicUrl } from '@/lib/publicUrl';
import { Icon } from '@/components/Icon';
import { Tap } from '@/components/ui';

/** In-app PDF reader: pages as images, so it reads the same on every phone browser; download for the real file. */
export default function PdfReader() {
  const insets = useSafeAreaInsets();
  const { name, title } = useLocalSearchParams<{ name: string; title?: string }>();
  const pages = (pdfPages as Record<string, number>)[name ?? ''] ?? 0;
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(1);
  const pageH = width * 1.414 + 12;
  const open = () => {
    const url = publicUrl(`/pdfs/${name}.pdf`);
    if (Platform.OS === 'web') window.open(url, '_blank', 'noopener');
    else Linking.openURL(url);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#3A3F35' }}>
      <StatusBar style="light" />
      <View style={{ paddingTop: insets.top, backgroundColor: C.oliveNight }}>
        <View style={{ height: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, gap: 4 }}>
          <Tap onPress={() => router.back()} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="back" size={22} color={C.white} strokeWidth={2.4} />
          </Tap>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={{ fontFamily: F.body, fontSize: 15, fontWeight: '700', color: C.white }}>{title ?? 'PDF'}</Text>
            <Text style={{ fontFamily: F.body, fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>Page {page} of {pages}</Text>
          </View>
          <Tap onPress={open} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }} accessibilityLabel="Download PDF">
            <Icon name="download" size={22} color={C.brassBright} />
          </Tap>
        </View>
      </View>
      <ScrollView
        onLayout={(e) => setWidth(e.nativeEvent.layout.width - 24)}
        scrollEventThrottle={64}
        onScroll={(e) => width && setPage(Math.min(pages, Math.max(1, Math.round(e.nativeEvent.contentOffset.y / pageH) + 1)))}
        contentContainerStyle={{ padding: 12, gap: 12, paddingBottom: insets.bottom + 24 }}
      >
        {width > 0 && Array.from({ length: pages }).map((_, i) => (
          <View key={i} style={{ width, height: width * 1.414, backgroundColor: C.white, borderRadius: 4, overflow: 'hidden' }}>
            <Image source={{ uri: publicUrl(`/pdfs/pages/${name}-${i + 1}.jpg`) }} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
