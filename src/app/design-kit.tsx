import React from 'react';
import { Text, View } from 'react-native';
import { RANKS } from '@/data/ranks';
import { FORCES } from '@/data/forces';
import { MEDALS } from '@/data/content';
import { Insignia } from '@/components/Insignia';
import { Medal, RibbonBar } from '@/components/Medal';
import { Screen, Section } from '@/components/ui';
import { C, type } from '@/theme';

/** Every insignia and medal on one page, for design review (open /design-kit). */
export default function DesignKit() {
  return (
    <Screen title="Design kit" kicker="Insignia · medals · ribbons" back>
      <Section title="Insignia">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14 }}>
          {RANKS.map((r) => (
            <View key={r.id} style={{ alignItems: 'center', width: '25%', paddingVertical: 8 }}>
              <Insignia rank={r.id} size={58} />
              <Text style={[type.small, { color: C.ink, fontWeight: '700' }]}>{r.abbr}</Text>
            </View>
          ))}
        </View>
      </Section>
      <Section title="Five forces">
        <View style={{ flexDirection: 'row', justifyContent: 'space-around', paddingHorizontal: 14 }}>
          {FORCES.map((f) => (
            <View key={f.id} style={{ alignItems: 'center' }}>
              <Insignia rank="comdt" size={52} force={f.id} />
              <Text style={[type.small, { color: C.ink, fontWeight: '700' }]}>{f.abbr}</Text>
            </View>
          ))}
        </View>
      </Section>
      <Section title="Medals">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14 }}>
          {MEDALS.map((m) => (
            <View key={m.id} style={{ alignItems: 'center', width: '25%', paddingVertical: 8 }}>
              <Medal def={m} size={56} />
              <Text style={[type.small, { fontSize: 11, textAlign: 'center' }]} numberOfLines={1}>{m.name}</Text>
            </View>
          ))}
        </View>
      </Section>
      <Section title="Ribbon rack">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 3, paddingHorizontal: 20 }}>
          {MEDALS.map((m) => <RibbonBar key={m.id} def={m} width={56} />)}
        </View>
      </Section>
    </Screen>
  );
}
