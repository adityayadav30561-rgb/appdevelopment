import React from 'react';
import { Image, Text, View } from 'react-native';
import { router } from 'expo-router';
import { C, F, R, shadow } from '@/theme';
import type { Pdf } from '@/data/content';
import { publicUrl } from '@/lib/publicUrl';
import { Icon } from './Icon';
import { T, Tap } from './ui';

/** A PDF with its first page as the cover; opens the in-app reader. */
export function PdfCard({ pdf, locked, onLocked, compact }: { pdf: Pdf; locked?: boolean; onLocked?: () => void; compact?: boolean }) {
  return (
    <Tap onPress={() => (locked ? onLocked?.() : router.push({ pathname: '/pdf/[name]', params: { name: pdf.name, title: pdf.title } }))} scale={0.98}
      style={[{ backgroundColor: C.surface, borderRadius: R.lg, padding: 12, flexDirection: 'row', gap: 14, alignItems: 'center' }, shadow(1)]}>
      <View style={{ width: compact ? 64 : 78, aspectRatio: 1 / 1.414, borderRadius: 6, overflow: 'hidden', borderWidth: 1, borderColor: C.line, backgroundColor: C.white }}>
        <Image source={{ uri: publicUrl(`/pdfs/pages/${pdf.name}-1.jpg`) }} style={{ width: '100%', height: '100%', opacity: locked ? 0.4 : 1 }} resizeMode="cover" />
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ backgroundColor: C.redSoft, borderRadius: 4, paddingHorizontal: 5, paddingVertical: 1 }}>
            <Text style={{ fontFamily: F.display, fontSize: 11, color: C.red }}>PDF</Text>
          </View>
          <T v="small" style={{ fontSize: 12 }}>{pdf.pages} {pdf.pages === 1 ? 'page' : 'pages'}</T>
        </View>
        <T v="title" numberOfLines={2}>{pdf.title}</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 }}>
          <Icon name={locked ? 'lock' : 'book'} size={14} color={locked ? C.faint : C.olive} />
          <Text style={{ fontFamily: F.body, fontSize: 13, fontWeight: '700', color: locked ? C.faint : C.olive }}>{locked ? 'Unlock to read' : 'Read'}</Text>
        </View>
      </View>
    </Tap>
  );
}
