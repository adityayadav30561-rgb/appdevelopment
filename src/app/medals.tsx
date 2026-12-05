import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { C, F, R, shadow } from '@/theme';
import { MEDALS, MedalDef } from '@/data/content';
import { useGame } from '@/store/game';
import { Medal } from '@/components/Medal';
import { Sheet } from '@/components/Sheet';
import { Chip, Rise, Screen, T, Tap } from '@/components/ui';

const TIER = { bronze: ['Bronze', '#82502A', '#F3E2D2'], silver: ['Silver', '#59616A', '#E9ECEF'], gold: ['Gold', '#7A5408', C.brassSoft] } as const;

export default function Medals() {
  const won = useGame((s) => s.medals);
  const [open, setOpen] = useState<MedalDef | null>(null);
  const count = MEDALS.filter((m) => won[m.id]).length;

  return (
    <View style={{ flex: 1 }}>
      <Screen title="Medals" kicker={`${count} of ${MEDALS.length} awarded`} back>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, marginTop: 8 }}>
          {MEDALS.map((m, i) => {
            const has = !!won[m.id];
            return (
              <Rise key={m.id} delay={i * 40} style={{ width: '33.33%', padding: 6 }}>
                <Tap onPress={() => setOpen(m)} scale={0.95} style={{ backgroundColor: has ? C.surface : C.surfaceAlt, borderRadius: R.lg, paddingVertical: 12, alignItems: 'center', gap: 6, ...(has ? shadow(1) : {}) }}>
                  <Medal def={m} size={58} locked={!has} />
                  <Text style={{ fontFamily: F.display, fontSize: 14, color: has ? C.ink : C.muted, textTransform: 'uppercase', textAlign: 'center' }} numberOfLines={1}>{m.name}</Text>
                </Tap>
              </Rise>
            );
          })}
        </View>
      </Screen>
      <Sheet open={!!open} onClose={() => setOpen(null)}>
        {open && (
          <View style={{ alignItems: 'center', gap: 8 }}>
            <Medal def={open} size={110} locked={!won[open.id]} />
            <Chip label={TIER[open.tier][0]} color={TIER[open.tier][1]} bg={TIER[open.tier][2]} />
            <T v="h1">{open.name}</T>
            <T v="body" style={{ textAlign: 'center' }}>{open.how}</T>
            <T v="small">{won[open.id] ? `Awarded ${won[open.id]}` : 'Not yet awarded'}</T>
          </View>
        )}
      </Sheet>
    </View>
  );
}
